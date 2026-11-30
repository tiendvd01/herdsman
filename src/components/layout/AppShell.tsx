import { ModuleHeader } from './ModuleHeader';
import { isTauri, invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { check } from '@tauri-apps/plugin-updater';
import { useQuery } from '@tanstack/react-query';
import { useFileClose } from '@/components/files/FileCloseDialog';
import { isDirty, useFileStore } from '@/stores/useFileStore';
import { toast } from '@/components/ui/toast';
import { api, errMsg } from '@/lib/api';
import { Sidebar } from './Sidebar';
import { WorkspaceView } from './WorkspaceView';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { RightPanel } from '@/components/panels/RightPanel';
import lightIconUrl from '@/assets/herdsman_lightmode.png';
import darkIconUrl from '@/assets/herdsman_darkmode.png';
import { IS_MAC, TRAFFIC_LIGHTS_PAD } from '@/lib/platform';
import { useThemeColors } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { useZoomEffect } from '@/lib/zoomShortcuts';
import { ZoomIndicator } from './ZoomIndicator';
import { allProjects, PullRequestsView, usePullRequests } from './PullRequests';
import { readProjectOrder } from '@/lib/useNavigationOrder';
import { ProjectPickerSidebar } from './ProjectPickerSidebar';
import { StatusBar } from './StatusBar';
import { NavigationRail } from './NavigationRail';
import { SettingsView } from '@/components/settings/SettingsView';
import { ProjectMcpSection } from '@/components/settings/ProjectMcpSection';
import { ProjectSkillsSection } from '@/components/settings/ProjectSkillsSection';
import { useUiStore } from '@/stores/useUiStore';

export function AppShell() {
  useZoomEffect();
  const windowTransparency = useUiStore((s) => s.windowTransparency);
  const backgroundBlur = useUiStore((s) => s.backgroundBlur);
  const transparency = IS_MAC && isTauri() ? windowTransparency : 0;
  const translucent = transparency > 0;
  const blur = translucent ? backgroundBlur : 0;
  const [reduceTransparency, setReduceTransparency] = useState(true);
  const effectiveTransparency = reduceTransparency ? 0 : transparency;
  const appliedBlur = useRef(false);

  useEffect(() => {
    if (!IS_MAC || !isTauri()) return;
    let active = true;
    const subscription = listen<boolean>('reduce-transparency-changed', ({ payload }) => {
      if (active) setReduceTransparency(payload);
    });
    return () => {
      active = false;
      void subscription.then((unlisten) => unlisten()).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!translucent && !appliedBlur.current) return;
    let active = true;
    appliedBlur.current = blur > 0;
    void api.setWindowBackgroundBlur(blur).then((reduced) => {
      if (active) setReduceTransparency(reduced);
    }).catch((error) => console.error('Could not apply window background blur', error));
    return () => { active = false; };
  }, [blur, reduceTransparency, translucent]);
  const fileClose = useFileClose();
  const installingUpdate = useRef(false);
  const [restarting, setRestarting] = useState(false);
  const update = useQuery({
    queryKey: ['downloaded-app-update'],
    enabled: import.meta.env.PROD && IS_MAC && isTauri(),
    queryFn: async () => {
      const next = await check({ timeout: 15000 });
      if (!next) return null;
      try {
        await next.download();
        return next;
      } catch (error) {
        await next.close().catch(() => {});
        throw error;
      }
    },
    staleTime: Infinity,
    refetchInterval: ({ state }) => state.data ? false : 60 * 60 * 1000,
  });
  const { appearance } = useThemeColors();
  const pullRequests = usePullRequests();
  const screen = useUiStore((s) => s.screen);
  const projectsVisible = screen === 'projects';
  const pullRequestsVisible = screen === 'pull-requests';
  const skillsVisible = screen === 'skills';
  const mcpVisible = screen === 'mcp';
  /** Skills and MCP share one project picker selection. */
  const projectSettingsVisible = skillsVisible || mcpVisible;
  const workspaceProjectId = useUiStore((s) => s.projectId);
  const workspaceId = useUiStore((s) => s.workspaceId);
  const [skillsSelection, setSkillsSelection] = useState<string>();
  const projectQuery = pullRequests.projectQuery;
  const projectsById = new Map(projectQuery.data?.map((project) => [project.id, project]));
  const orderedProjects = readProjectOrder([...projectsById.keys()]).map((id) => projectsById.get(id)!);
  const skillsProjectId = projectsById.get(skillsSelection ?? workspaceProjectId ?? '')?.id ?? orderedProjects[0]?.id;

  const terminalProjectId = workspaceId ? workspaceProjectId
    : pullRequestsVisible ? projectsById.get(pullRequests.projectId ?? '')?.id
    : projectSettingsVisible ? skillsProjectId
    : workspaceProjectId;

  useEffect(() => {
    if (projectSettingsVisible && projectQuery.isSuccess) setSkillsSelection(skillsProjectId);
  }, [projectSettingsVisible, projectQuery.isSuccess, skillsProjectId]);

  function reviewFiles(finish: () => void) {
    if (installingUpdate.current) return;
    const { tabs } = useFileStore.getState();
    if (tabs.some((file) => file.saving)) {
      toast('Wait for the file to finish saving before quitting.', 'error');
      return;
    }
    const dirty = tabs.find(isDirty);
    if (dirty) fileClose.close(dirty, () => reviewFiles(finish));
    else finish();
  }

  async function restartToUpdate() {
    const next = update.data;
    if (!next || installingUpdate.current) return;
    installingUpdate.current = true;
    setRestarting(true);
    try {
      await next.install();
      await invoke('exit_after_file_review', { restart: true });
    } catch (error) {
      installingUpdate.current = false;
      setRestarting(false);
      toast(errMsg(error), 'error');
    }
  }

  useEffect(() => {
    if (!isTauri()) return;
    const quit = () => reviewFiles(() => {
      void invoke('exit_after_file_review').catch((error) => toast(errMsg(error), 'error'));
    });
    const stop = [listen('review-files-before-quit', quit)];
    if (!IS_MAC) {
      stop.push(getCurrentWindow().onCloseRequested((event) => {
        event.preventDefault();
        quit();
      }));
    }
    return () => {
      for (const listener of stop) void listener.then((unlisten) => unlisten()).catch(() => {});
    };
  }, []);
  return (
    <div
      className="flex h-full min-h-0 flex-col app-backdrop text-foreground"
      data-translucent-window={effectiveTransparency > 0 || undefined}
      style={{ '--window-background-opacity': `${100 - effectiveTransparency}%` } as CSSProperties}
    >
      <div className="relative flex min-h-0 flex-1">
        <div className={cn('pointer-events-none absolute left-0 top-0 z-10 flex h-11 items-center', IS_MAC ? TRAFFIC_LIGHTS_PAD : 'pl-2')}>
          <img src={appearance === 'dark' ? darkIconUrl : lightIconUrl} alt="Herdsman" className="size-6 rounded-sm" />
        </div>
        {fileClose.dialog}
        <NavigationRail unread={pullRequests.unread} />
        <div hidden={!projectsVisible} className={!projectsVisible ? undefined : 'contents'}><Sidebar pullRequestsByProject={pullRequests.worktreePullsByProject} /></div>
        {(pullRequestsVisible || projectSettingsVisible) && (
          <ProjectPickerSidebar
            projects={orderedProjects}
            selectedId={pullRequestsVisible ? pullRequests.projectId : skillsProjectId}
            allProjectsId={pullRequestsVisible ? allProjects : undefined}
            pending={projectQuery.isPending}
            onRetry={projectQuery.isError ? () => void projectQuery.refetch() : undefined}
            onSelect={pullRequestsVisible ? pullRequests.selectProject : setSkillsSelection}
          />
        )}
        <main tabIndex={-1} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">
          <div data-tauri-drag-region className="h-11 shrink-0 border-b border-border glass-chrome" />
          <div hidden={!projectsVisible} className={!projectsVisible ? undefined : 'flex min-h-0 flex-1 flex-col'}>
            <WorkspaceView visible={projectsVisible} />
          </div>
          {screen === 'pull-requests' && <PullRequestsView tracker={pullRequests} />}
          {screen === 'settings' && <SettingsView />}
          {skillsVisible && (
            <section aria-labelledby="skills-title" className="flex min-h-0 flex-1 flex-col">
              <ModuleHeader id="skills-title" title="Skills" />
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                {skillsProjectId ? (
                  <ProjectSkillsSection key={skillsProjectId} projectId={skillsProjectId} />
                ) : !projectQuery.isPending && !projectQuery.isError && (
                  <p className="text-sm text-muted-foreground">Add a project in Projects to manage its skills.</p>
                )}
              </div>
            </section>
          )}
          {mcpVisible && (
            <section aria-labelledby="mcp-title" className="flex min-h-0 flex-1 flex-col">
              <ModuleHeader id="mcp-title" title="MCP" />
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                {skillsProjectId ? (
                  <ProjectMcpSection key={skillsProjectId} projectId={skillsProjectId} />
                ) : !projectQuery.isPending && !projectQuery.isError && (
                  <p className="text-sm text-muted-foreground">Add a project in Projects to manage its MCP servers.</p>
                )}
              </div>
            </section>
          )}
        </main>
        <div hidden={!projectsVisible} className={!projectsVisible ? undefined : 'contents'}><RightPanel /></div>
        <ZoomIndicator />
      </div>
      <StatusBar workspaceId={workspaceId} projectId={terminalProjectId ?? null}
        updateVersion={update.data?.version} restarting={restarting}
        onRestartToUpdate={() => reviewFiles(() => void restartToUpdate())} />
    </div>
  );
}
