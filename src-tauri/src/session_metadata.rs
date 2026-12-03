use crate::error::{AppError, AppResult};
use serde_json::{json, Value};
use std::fs;
use std::io::{BufRead, BufReader, Write};
use std::path::Path;

const READ_ERROR: &str =
    "Could not read session metadata. Check storage access and try Resume again.";
const WRITE_ERROR: &str = "Could not save session metadata. Check free space and storage permissions, then try Resume again.";

enum Metadata {
    Missing,
    Corrupt(Vec<u8>),
    Valid(Value),
}

fn parse(bytes: &[u8]) -> Option<Value> {
    let value: Value = serde_json::from_slice(bytes).ok()?;
    let fields = value.as_object()?;
    let string = |key| {
        fields
            .get(key)
            .is_none_or(|v| v.as_str().is_some_and(|s| !s.trim().is_empty()))
    };
    (["engine_session_id", "engine", "cwd", "permission_mode"]
        .into_iter()
        .all(string)
        && (fields.get("model").is_some_and(Value::is_null) || string("model"))
        && fields.get("inherited_model").is_none_or(Value::is_boolean))
    .then_some(value)
}

fn read(dir: &Path) -> AppResult<Metadata> {
    match fs::read(dir.join("meta.json")) {
        Ok(bytes) => Ok(match parse(&bytes) {
            Some(value) => Metadata::Valid(value),
            None => Metadata::Corrupt(bytes),
        }),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(Metadata::Missing),
        Err(_) => Err(AppError::new("metadata_read", READ_ERROR)),
    }
}

pub fn write(dir: &Path, value: &Value) -> AppResult<()> {
    let save = || -> std::io::Result<()> {
        fs::create_dir_all(dir)?;
        let mut staged = tempfile::Builder::new()
            .prefix(".meta-")
            .suffix(".tmp")
            .tempfile_in(dir)?;
        serde_json::to_writer_pretty(staged.as_file_mut(), value)?;
        staged.flush()?;
        staged
            .persist(dir.join("meta.json"))
            .map_err(|error| error.error)?;
        Ok(())
    };
    save().map_err(|_| AppError::new("metadata_write", WRITE_ERROR))
}

fn evidence(dir: &Path) -> AppResult<(bool, std::collections::BTreeSet<String>)> {
    let path = dir.join("events.ndjson");
    let file = match fs::File::open(path) {
        Ok(file) => file,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            return Ok((false, Default::default()))
        }
        Err(_) => return Err(AppError::new("metadata_read", READ_ERROR)),
    };
    let mut used = false;
    let mut ids = std::collections::BTreeSet::new();
    for line in BufReader::new(file).split(b'\n') {
        let line = line.map_err(|_| AppError::new("metadata_read", READ_ERROR))?;
        if line.is_empty() {
            continue;
        }
        let Ok(event) = serde_json::from_slice::<Value>(&line) else {
            used = true;
            continue;
        };
        match event["type"].as_str() {
            Some("engine_session") => {
                used = true;
                if let Some(id) = event["engine_session_id"]
                    .as_str()
                    .filter(|id| !id.trim().is_empty())
                {
                    ids.insert(id.to_owned());
                }
            }
            Some(
                "user_message"
                | "codex_history_imported"
                | "turn_start"
                | "tool_use"
                | "assistant_message",
            ) => used = true,
            _ => {}
        }
    }
    Ok((used, ids))
}

pub fn prepare(dir: &Path, engine: &str, db_id: Option<&str>, fresh: bool) -> AppResult<bool> {
    let stored = read(dir)?;
    let missing = matches!(stored, Metadata::Missing);
    if let Metadata::Valid(value) = &stored {
        if value["engine"]
            .as_str()
            .is_some_and(|saved| saved != engine)
        {
            return Err(AppError::new("metadata_identity", "Session metadata belongs to a different agent. Restore the correct metadata and try Resume again."));
        }
        if value["engine_session_id"].is_string() && value["assigning_engine_id"] != true {
            return Ok(false);
        }
    }
    if fresh && missing {
        return Ok(false);
    }

    let (used, mut ids) = evidence(dir)?;
    if let Metadata::Valid(value) = &stored {
        if let Some(id) = value["engine_session_id"].as_str() {
            ids.insert(id.to_owned());
        }
    }
    if let Some(id) = db_id.filter(|id| !id.trim().is_empty()) {
        ids.insert(id.to_owned());
    }
    if matches!(&stored, Metadata::Valid(value) if value["assigning_engine_id"] != true)
        && !used
        && ids.is_empty()
    {
        return Ok(false);
    }
    let Some(id) = ids.first().filter(|_| ids.len() == 1) else {
        let problem = if missing {
            "Session metadata is missing."
        } else {
            "Session metadata is incomplete or damaged."
        };
        return Err(AppError::new("metadata_recovery", format!("{problem} Could not verify the agent session. Restore the metadata and try Resume again.")));
    };
    let mut value = match stored {
        Metadata::Valid(value) => value,
        Metadata::Missing => json!({}),
        Metadata::Corrupt(bytes) => {
            let archive = || -> std::io::Result<()> {
                let mut backup = tempfile::Builder::new()
                    .prefix("meta-damaged-")
                    .tempfile_in(dir)?;
                backup.write_all(&bytes)?;
                backup.keep().map_err(|error| error.error)?;
                Ok(())
            };
            archive().map_err(|_| AppError::new("metadata_write", WRITE_ERROR))?;
            json!({})
        }
    };
    value["engine_session_id"] = json!(id);
    value["engine"] = json!(engine);
    value["permission_mode"] = json!("ask");
    value["recovered_identity"] = json!(true);
    value["assigning_engine_id"] = json!(false);
    write(dir, &value)?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn shared_legacy_fixtures() {
        let fixtures: Value = serde_json::from_str(include_str!(
            "../../sidecar/test/fixtures/session-metadata/cases.json"
        ))
        .unwrap();
        for case in fixtures.as_array().unwrap() {
            assert_eq!(
                parse(case["text"].as_str().unwrap().as_bytes()).is_some(),
                case["valid"] == true
            );
        }
    }

    #[test]
    fn recovers_corrupt_metadata_and_preserves_evidence() {
        let temp = tempfile::tempdir().unwrap();
        let dir = temp.path();
        let broken = b"{\"engine_session_id\":";
        fs::write(dir.join("meta.json"), broken).unwrap();
        fs::write(
            dir.join("events.ndjson"),
            b"{\"type\":\"engine_session\",\"engine_session_id\":\"thread-1\"}\n",
        )
        .unwrap();
        assert!(prepare(dir, "codex", Some("thread-1"), false).unwrap());
        let Metadata::Valid(value) = read(dir).unwrap() else {
            panic!("missing repaired metadata")
        };
        assert_eq!(value["engine_session_id"], "thread-1");
        assert_eq!(value["permission_mode"], "ask");
        assert_eq!(value["recovered_identity"], true);
        assert!(fs::read_dir(dir).unwrap().flatten().any(|entry| {
            entry
                .file_name()
                .to_string_lossy()
                .starts_with("meta-damaged-")
                && fs::read(entry.path()).unwrap() == broken
        }));
    }

    #[test]
    fn missing_conflicting_and_unreadable_metadata_are_distinct() {
        let temp = tempfile::tempdir().unwrap();
        let dir = temp.path();
        assert!(!prepare(dir, "claude", None, true).unwrap());
        assert!(prepare(dir, "claude", None, false)
            .unwrap_err()
            .message
            .contains("missing"));
        fs::write(
            dir.join("events.ndjson"),
            b"{\"type\":\"engine_session\",\"engine_session_id\":\"other\"}\n",
        )
        .unwrap();
        assert_eq!(
            prepare(dir, "claude", Some("expected"), false)
                .unwrap_err()
                .code,
            "metadata_recovery"
        );
        fs::create_dir(dir.join("meta.json")).unwrap();
        assert_eq!(
            prepare(dir, "claude", Some("expected"), false)
                .unwrap_err()
                .code,
            "metadata_read"
        );
        assert_eq!(
            write(dir, &json!({"engine": "claude"})).unwrap_err().code,
            "metadata_write"
        );
    }

    #[test]
    fn unfinished_identity_assignment_blocks_a_new_thread() {
        let temp = tempfile::tempdir().unwrap();
        write(
            temp.path(),
            &json!({"engine": "codex", "assigning_engine_id": true}),
        )
        .unwrap();
        assert_eq!(
            prepare(temp.path(), "codex", None, false).unwrap_err().code,
            "metadata_recovery"
        );
    }
}
