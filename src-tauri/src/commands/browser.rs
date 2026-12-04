use crate::error::{AppError, AppResult};
use tauri::Url;
use tokio::process::Command;

#[tauri::command]
pub async fn open_web_url(url: String) -> AppResult<()> {
    let url = Url::parse(&url)
        .ok()
        .filter(|url| matches!(url.scheme(), "http" | "https") && url.has_host())
        .ok_or_else(|| AppError::new("invalid_url", "Invalid web link."))?;
    let launcher = if cfg!(target_os = "macos") {
        "open"
    } else {
        "xdg-open"
    };
    let status = Command::new(launcher).arg(url.as_str()).status().await;
    if status.is_ok_and(|status| status.success()) {
        Ok(())
    } else {
        Err(AppError::new(
            "unavailable",
            "Could not open the link in your browser.",
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn rejects_non_web_urls() {
        for url in ["file:///tmp/report.md", "javascript:alert(1)", "https://"] {
            let error = open_web_url(url.to_owned()).await.unwrap_err();
            assert_eq!(error.code, "invalid_url");
        }
    }
}
