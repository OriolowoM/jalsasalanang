'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Star,
  X,
} from 'lucide-react';

interface AdminEvent {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  driveFolderId: string;
  isActive: boolean;
  approvalRequired: boolean;
  excludedFolderNames: string[] | null;
  syncLock: { runId: string; expiresAt: string; heartbeatAt: string } | null;
  syncLogs: SyncLogRow[];
}

interface SyncLogRow {
  id: string;
  runId: string;
  triggeredBy: string;
  status: 'RUNNING' | 'SUCCESS' | 'PARTIAL' | 'FAILED';
  foldersScanned: number;
  filesSynced: number;
  filesSkippedUnchanged: number;
  duplicatesSkipped: number;
  unsupportedSkipped: number;
  failedCount: number;
  errorSummary: string | null;
  startedAt: string;
  finishedAt: string | null;
}

interface AdminCategory {
  id: string;
  parentId: string | null;
  level: 'DAY' | 'SESSION';
  slug: string;
  driveName: string;
  displayNameOverride: string | null;
  sortOrder: number;
  sortOrderLocked: boolean;
  photoCount: number;
  autoCoverFileId: string | null;
  customCoverFileId: string | null;
  coverThumbUrl: string | null;
  isDeletedInDrive: boolean;
  isHiddenByAdmin: boolean;
  children?: AdminCategory[];
}

interface AdminMediaRow {
  id: string;
  driveFileId: string;
  fileName: string;
  thumbUrl: string;
  width: number;
  height: number;
  isDuplicate: boolean;
  isDeletedInDrive: boolean;
  isHiddenByAdmin: boolean;
}

export default function DriveGalleryManager({ editions }: { editions: any[] }) {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [syncStatus, setSyncStatus] = useState<{
    event: AdminEvent;
    lock: any;
    logs: SyncLogRow[];
    counts: { visible: number; hidden: number; duplicates: number; deleted: number; pendingApproval: number };
  } | null>(null);
  const [days, setDays] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create event modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('Jalsa 2026');
  const [newSlug, setNewSlug] = useState('jalsa-2026');
  const [newFolderId, setNewFolderId] = useState('');
  const [newEditionId, setNewEditionId] = useState('');
  const [newApprovalRequired, setNewApprovalRequired] = useState(false);
  const [newExcluded, setNewExcluded] = useState('');

  // Moderate category modal
  const [moderatingCat, setModeratingCat] = useState<AdminCategory | null>(null);
  const [catMedia, setCatMedia] = useState<AdminMediaRow[]>([]);
  const [loadingCatMedia, setLoadingCatMedia] = useState(false);
  const [nameDrafts, setNameDrafts] = useState<Record<string, string>>({});
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string>>({});

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/gallery/admin/events', { credentials: 'include' });
      const json = await res.json();
      if (json.success) {
        setEvents(json.data);
        if (!selectedSlug && json.data.length > 0) {
          setSelectedSlug(json.data[0].slug);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedSlug]);

  const loadEventDetails = useCallback(async (slug: string) => {
    if (!slug) return;
    try {
      const [statusRes, catRes] = await Promise.all([
        fetch(`/api/v1/gallery/admin/${encodeURIComponent(slug)}/sync-status`, { credentials: 'include' }),
        fetch(`/api/v1/gallery/admin/${encodeURIComponent(slug)}/categories`, { credentials: 'include' }),
      ]);
      const [statusJson, catJson] = await Promise.all([statusRes.json(), catRes.json()]);
      if (statusJson.success) setSyncStatus(statusJson.data);
      if (catJson.success) {
        setDays(catJson.data);
        const names: Record<string, string> = {};
        const orders: Record<string, string> = {};
        for (const d of catJson.data as AdminCategory[]) {
          names[d.id] = d.displayNameOverride || '';
          orders[d.id] = String(d.sortOrder);
          for (const s of d.children || []) {
            names[s.id] = s.displayNameOverride || '';
            orders[s.id] = String(s.sortOrder);
          }
        }
        setNameDrafts(names);
        setOrderDrafts(orders);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (selectedSlug) loadEventDetails(selectedSlug);
  }, [selectedSlug, loadEventDetails]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await fetch('/api/v1/gallery/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: newSlug.trim(),
          driveFolderId: newFolderId.trim(),
          editionId: newEditionId || undefined,
          approvalRequired: newApprovalRequired,
          excludedFolderNames: newExcluded
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'err', text: json.message || 'Could not register event.' });
        return;
      }
      setShowNewModal(false);
      setNewFolderId('');
      await loadEvents();
      setSelectedSlug(json.data.slug);
      setMessage({ type: 'ok', text: `Registered Drive event "${json.data.title}".` });
    } catch (err: any) {
      setMessage({ type: 'err', text: err?.message || 'Error creating event.' });
    }
  };

  const handleTriggerSync = async () => {
    if (!selectedSlug) return;
    setSyncing(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/v1/gallery/admin/${encodeURIComponent(selectedSlug)}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'err', text: json.message || 'Sync trigger failed.' });
      } else {
        setMessage({ type: 'ok', text: json.message || 'Sync dispatched.' });
        loadEventDetails(selectedSlug);
      }
    } catch (err: any) {
      setMessage({ type: 'err', text: err?.message || 'Sync trigger error.' });
    } finally {
      setSyncing(false);
    }
  };

  const handlePatchCategory = async (categoryId: string, body: Record<string, any>) => {
    setMessage(null);
    const res = await fetch(`/api/v1/gallery/admin/categories/${encodeURIComponent(categoryId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setMessage({ type: 'err', text: json.message || 'Failed to update category.' });
      return;
    }
    await loadEventDetails(selectedSlug);
  };

  const openModeration = async (cat: AdminCategory) => {
    setModeratingCat(cat);
    setLoadingCatMedia(true);
    try {
      const res = await fetch(
        `/api/v1/gallery/admin/${encodeURIComponent(selectedSlug)}/categories/${encodeURIComponent(cat.id)}/media`,
        { credentials: 'include' }
      );
      const json = await res.json();
      if (json.success) setCatMedia(json.data);
    } finally {
      setLoadingCatMedia(false);
    }
  };

  const toggleMediaHidden = async (item: AdminMediaRow) => {
    const res = await fetch(`/api/v1/gallery/admin/media/${encodeURIComponent(item.driveFileId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ isHiddenByAdmin: !item.isHiddenByAdmin }),
    });
    const json = await res.json();
    if (json.success) {
      setCatMedia((prev) =>
        prev.map((m) =>
          m.driveFileId === item.driveFileId ? { ...m, isHiddenByAdmin: !m.isHiddenByAdmin } : m
        )
      );
      loadEventDetails(selectedSlug);
    }
  };

  const setCustomCover = async (driveFileId: string | null) => {
    if (!moderatingCat) return;
    await handlePatchCategory(moderatingCat.id, { customCoverFileId: driveFileId });
    setModeratingCat((prev) => (prev ? { ...prev, customCoverFileId: driveFileId } : null));
  };

  const latestLog = syncStatus?.logs?.[0];

  return (
    <div className="space-y-6">
      {/* Top Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {events.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => setSelectedSlug(ev.slug)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                selectedSlug === ev.slug
                  ? 'bg-forest text-white border-forest'
                  : 'bg-white text-charcoal border-gray-200 hover:border-teal'
              }`}
            >
              {ev.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-gray-50 border border-gray-200 text-charcoal rounded-lg text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Drive Event</span>
          </button>
          {selectedSlug && (
            <button
              type="button"
              onClick={handleTriggerSync}
              disabled={syncing || Boolean(syncStatus?.lock)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal hover:bg-forest text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing || syncStatus?.lock ? 'animate-spin' : ''}`} />
              <span>{syncStatus?.lock ? 'Sync Running...' : 'Sync Now'}</span>
            </button>
          )}
        </div>
      </div>

      {message && (
        <div
          className={`flex items-center justify-between rounded-xl px-4 py-3 text-xs font-semibold border ${
            message.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          <span>{message.text}</span>
          <button type="button" onClick={() => setMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Alert banner if latest sync failed or partial */}
      {latestLog && (latestLog.status === 'FAILED' || latestLog.status === 'PARTIAL') && (
        <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Latest sync finished with status: {latestLog.status}</p>
            {latestLog.errorSummary && <p className="mt-0.5 text-amber-800">{latestLog.errorSummary}</p>}
          </div>
        </div>
      )}

      {loading ? (
        <div className="h-48 rounded-xl bg-gray-100 animate-pulse" />
      ) : events.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
          <FolderOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-charcoal">No Google Drive events registered yet</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
            Register the <span className="font-semibold">Jalsa 2026</span> Drive root folder ID to enable automated GitHub Actions syncing to Cloudflare R2.
          </p>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            Register Jalsa 2026
          </button>
        </div>
      ) : (
        <>
          {/* Counts Overview */}
          {syncStatus && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Visible Photos', value: syncStatus.counts.visible, color: 'text-teal' },
                { label: 'Admin Hidden', value: syncStatus.counts.hidden, color: 'text-gray-700' },
                { label: 'MD5 Duplicates', value: syncStatus.counts.duplicates, color: 'text-amber-700' },
                { label: 'Deleted in Drive', value: syncStatus.counts.deleted, color: 'text-red-600' },
                { label: 'Pending Folders', value: syncStatus.counts.pendingApproval, color: 'text-forest' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    {stat.label}
                  </p>
                  <p className={`text-2xl font-display font-extrabold mt-1 ${stat.color}`}>
                    {stat.value.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Day / Session Tree */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-charcoal">Days &amp; Sessions</h2>
              {syncStatus?.event && (
                <label className="inline-flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncStatus.event.approvalRequired}
                    onChange={async (e) => {
                      await fetch(`/api/v1/gallery/admin/events/${syncStatus.event.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ approvalRequired: e.target.checked }),
                      });
                      loadEventDetails(selectedSlug);
                    }}
                  />
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  <span>Require approval for new folders (Lajna/privacy gate)</span>
                </label>
              )}
            </div>

            {days.length === 0 ? (
              <p className="p-6 text-xs text-gray-500">No synced folders yet. Click &ldquo;Sync Now&rdquo; after configuring Drive and R2 secrets.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {days.map((day) => (
                  <div key={day.id} className="p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-forest text-white text-[10px] font-bold uppercase">
                          Day
                        </span>
                        <span className="font-bold text-sm text-charcoal">
                          {day.displayNameOverride || day.driveName}
                        </span>
                        <span className="text-[11px] text-gray-400">/{day.slug}</span>
                        <span className="text-[11px] text-teal font-semibold">
                          ({day.photoCount} photos)
                        </span>
                        {day.isHiddenByAdmin && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Hidden
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          className="w-16 px-2 py-1 text-xs border border-gray-200 rounded"
                          value={orderDrafts[day.id] ?? day.sortOrder}
                          onChange={(e) => setOrderDrafts((p) => ({ ...p, [day.id]: e.target.value }))}
                          aria-label="Day sort order"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handlePatchCategory(day.id, { sortOrder: parseInt(orderDrafts[day.id] || '0', 10) || 0 })
                          }
                          className="p-1.5 rounded bg-white border border-gray-200 hover:border-teal text-gray-600"
                          title="Save sort order"
                        >
                          <Save className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePatchCategory(day.id, { isHiddenByAdmin: !day.isHiddenByAdmin })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-semibold bg-white hover:bg-gray-100"
                        >
                          {day.isHiddenByAdmin ? <Eye className="w-3 h-3 text-teal" /> : <EyeOff className="w-3 h-3 text-gray-500" />}
                          {day.isHiddenByAdmin ? 'Approve / Show' : 'Hide Day'}
                        </button>
                      </div>
                    </div>

                    {(day.children || []).length > 0 && (
                      <div className="pl-4 sm:pl-7 space-y-2">
                        {(day.children || []).map((session) => (
                          <div
                            key={session.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-8 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                                {session.coverThumbUrl ? (
                                  <img src={session.coverThumbUrl} alt="" className="w-full h-full object-cover object-top" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <ImageIcon className="w-4 h-4" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-charcoal truncate">
                                  {session.displayNameOverride || session.driveName}{' '}
                                  <span className="font-normal text-gray-400">({session.photoCount})</span>
                                </p>
                                <p className="text-[10px] text-gray-400 truncate">
                                  Drive: {session.driveName} · /{session.slug}
                                </p>
                              </div>
                              {session.isHiddenByAdmin && (
                                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                  Hidden
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Display override"
                                value={nameDrafts[session.id] ?? ''}
                                onChange={(e) => setNameDrafts((p) => ({ ...p, [session.id]: e.target.value }))}
                                className="w-32 px-2 py-1 text-[11px] border border-gray-200 rounded"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handlePatchCategory(session.id, {
                                    displayNameOverride: nameDrafts[session.id] || null,
                                  })
                                }
                                className="p-1.5 rounded border border-gray-200 hover:border-teal text-gray-600"
                                title="Save display name override"
                              >
                                <Save className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openModeration(session)}
                                className="px-2.5 py-1 rounded bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-bold"
                              >
                                Photos / Cover
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handlePatchCategory(session.id, { isHiddenByAdmin: !session.isHiddenByAdmin })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-gray-200 text-[11px] font-semibold hover:bg-gray-50"
                              >
                                {session.isHiddenByAdmin ? 'Show' : 'Hide'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sync Logs */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100">
              <h2 className="text-sm font-bold text-charcoal">Recent Sync Logs</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Trigger</th>
                    <th className="px-4 py-2.5">Synced</th>
                    <th className="px-4 py-2.5">Unchanged</th>
                    <th className="px-4 py-2.5">Duplicates</th>
                    <th className="px-4 py-2.5">Skipped</th>
                    <th className="px-4 py-2.5">Failed</th>
                    <th className="px-4 py-2.5">Started</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(syncStatus?.logs || []).map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-bold">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.status === 'PARTIAL'
                                ? 'bg-amber-100 text-amber-800'
                                : log.status === 'RUNNING'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {log.status === 'SUCCESS' && <CheckCircle2 className="w-3 h-3" />}
                          {log.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">{log.triggeredBy}</td>
                      <td className="px-4 py-2.5 font-semibold">{log.filesSynced}</td>
                      <td className="px-4 py-2.5 text-gray-500">{log.filesSkippedUnchanged}</td>
                      <td className="px-4 py-2.5 text-amber-700">{log.duplicatesSkipped}</td>
                      <td className="px-4 py-2.5 text-gray-500">{log.unsupportedSkipped}</td>
                      <td className="px-4 py-2.5 text-red-600 font-semibold">{log.failedCount}</td>
                      <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                        {new Date(log.startedAt).toLocaleString('en-NG')}
                      </td>
                    </tr>
                  ))}
                  {(!syncStatus?.logs || syncStatus.logs.length === 0) && (
                    <tr>
                      <td colSpan={8} className="px-4 py-6 text-center text-gray-400">
                        No sync runs recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modal: Register Drive Event */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-display font-bold text-lg text-charcoal">Register Drive Event</h3>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Title *</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">URL Slug *</label>
                <input
                  required
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Google Drive Root Folder ID *
                </label>
                <input
                  required
                  value={newFolderId}
                  onChange={(e) => setNewFolderId(e.target.value)}
                  placeholder="Full ID from drive.google.com/drive/folders/..."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Linked Jalsa Edition</label>
                <select
                  value={newEditionId}
                  onChange={(e) => setNewEditionId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white"
                >
                  <option value="">None</option>
                  {editions.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {ed.year} — {ed.editionNumber}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Excluded Folder Names (comma-separated)
                </label>
                <input
                  value={newExcluded}
                  onChange={(e) => setNewExcluded(e.target.value)}
                  placeholder="e.g. Lajna Private, Raw Selects"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={newApprovalRequired}
                  onChange={(e) => setNewApprovalRequired(e.target.checked)}
                />
                <span>Hold newly synced folders hidden until approved</span>
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setShowNewModal(false)} className="px-4 py-2 text-xs font-semibold text-gray-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-bold">
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Moderate Session Photos & Set Custom Cover */}
      {moderatingCat && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-charcoal">
                  {moderatingCat.displayNameOverride || moderatingCat.driveName}
                </h3>
                <p className="text-xs text-gray-500">
                  Hide/unhide photos or pick a custom session cover image.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {moderatingCat.customCoverFileId && (
                  <button
                    type="button"
                    onClick={() => setCustomCover(null)}
                    className="text-xs font-semibold text-amber-700 hover:underline"
                  >
                    Clear Custom Cover
                  </button>
                )}
                <button type="button" onClick={() => setModeratingCat(null)}>
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            {loadingCatMedia ? (
              <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 overflow-y-auto pr-1">
                {catMedia.map((m) => {
                  const isCustomCover = moderatingCat.customCoverFileId === m.driveFileId;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-lg border overflow-hidden flex flex-col ${
                        m.isHiddenByAdmin || m.isDuplicate || m.isDeletedInDrive
                          ? 'border-amber-300 opacity-65'
                          : isCustomCover
                            ? 'border-teal ring-2 ring-teal/30'
                            : 'border-gray-200'
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-gray-100">
                        <img src={m.thumbUrl} alt="" className="w-full h-full object-cover object-top" />
                        {isCustomCover && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-teal text-white text-[9px] font-bold">
                            COVER
                          </span>
                        )}
                        {m.isDuplicate && (
                          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-600 text-white text-[9px] font-bold">
                            MD5 DUP
                          </span>
                        )}
                      </div>
                      <div className="p-2 flex flex-col gap-1">
                        <p className="text-[10px] text-gray-500 truncate">{m.fileName}</p>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setCustomCover(m.driveFileId)}
                            disabled={m.isDeletedInDrive || m.isDuplicate}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded bg-gray-100 hover:bg-teal hover:text-white text-[10px] font-bold disabled:opacity-40"
                          >
                            <Star className="w-3 h-3" />
                            Cover
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleMediaHidden(m)}
                            disabled={m.isDeletedInDrive}
                            className="inline-flex items-center justify-center px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-[10px] font-bold disabled:opacity-40"
                            title={m.isHiddenByAdmin ? 'Show photo' : 'Hide photo'}
                          >
                            {m.isHiddenByAdmin ? <Eye className="w-3 h-3 text-teal" /> : <EyeOff className="w-3 h-3 text-gray-600" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
