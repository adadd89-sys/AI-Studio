import { OPENROUTER_MODEL } from '../models.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot, BrainCircuit, Check, ChevronDown, ChevronRight, Volume2, VolumeX,
  CircleHelp, Code2, Command, FolderKanban, GitBranch, LayoutDashboard,
  MessageSquare, Plus, Send, Settings2, ShieldCheck, Sparkles, Terminal,
  Users, Workflow, Zap, FileText, Save, RefreshCw, GitCommit, X, Gauge, BarChart3, MessageCircle
} from 'lucide-react';

const EXECUTION_POLL_INTERVAL_MS = 5000;
const EXECUTION_POLL_ATTEMPTS = 360; // 30 minutes at 5-second intervals

const navigation = [
  { label: 'Обзор', icon: LayoutDashboard },
  { label: 'Чат с ИИ', icon: MessageCircle },
  { label: 'Проекты', icon: FolderKanban },
  { label: 'Команда ИИ', icon: Users },
  { label: 'Пользователи', icon: Users },
  { label: 'Процессы', icon: Workflow },
  { label: 'Код и файлы', icon: Code2 },
  { label: 'Расход ресурсов', icon: BarChart3 }
];

const agents = [
  { name: 'Gemini 4 Hydrogen', model: 'Google Gemini API · резерв: Gemini 3.8 Flash', role: 'Руководитель и координатор', tone: 'blue', logo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%238E75FF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2349C6F5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23g)%22%20d%3D%22M50%203C55%2028%2072%2045%2097%2050C72%2055%2055%2072%2050%2097C45%2072%2028%2055%203%2050C28%2045%2045%2028%2050%203Z%22%2F%3E%3C%2Fsvg%3E', key: 'gemini', detail: 'Разбирает запрос, формирует техническое задание, распределяет работу и объединяет результаты.' },
  { name: 'Gemini 3.8 Flash', model: 'Google Gemini API · бесплатный уровень', role: 'Независимый ревьюер и резерв', tone: 'blue', logo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%238E75FF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2349C6F5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23g)%22%20d%3D%22M50%203C55%2028%2072%2045%2097%2050C72%2055%2055%2072%2050%2097C45%2072%2028%2055%203%2050C28%2045%2045%2028%2050%203Z%22%2F%3E%3C%2Fsvg%3E', key: 'gemini38', detail: 'Проверяет готовые изменения отдельной моделью. Также используется как резервная модель ведущего агента.' },
  { name: 'Gemini 3.6 Flash', model: 'Google Gemini API · бесплатный уровень', role: 'Технический ревьюер', tone: 'blue', logo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%238E75FF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2349C6F5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23g)%22%20d%3D%22M50%203C55%2028%2072%2045%2097%2050C72%2055%2055%2072%2050%2097C45%2072%2028%2055%203%2050C28%2045%2045%2028%2050%203Z%22%2F%3E%3C%2Fsvg%3E', key: 'gemini36', detail: 'Независимо ищет ошибки логики, архитектурные риски и проблемы реализации.' },
  { name: 'Gemini 3.5 Flash-Lite', model: 'Google Gemini API · бесплатный уровень', role: 'Быстрый аналитик', tone: 'blue', logo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%238E75FF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2349C6F5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23g)%22%20d%3D%22M50%203C55%2028%2072%2045%2097%2050C72%2055%2055%2072%2050%2097C45%2072%2028%2055%203%2050C28%2045%2045%2028%2050%203Z%22%2F%3E%3C%2Fsvg%3E', key: 'geminiLite', detail: 'Быстрая проверка простых изменений и соответствия задаче.' },
  { name: 'Gemini 3.1 Flash-Lite', model: 'Google Gemini API · бесплатный уровень', role: 'Лёгкий дополнительный ревьюер', tone: 'blue', logo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%238E75FF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2349C6F5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23g)%22%20d%3D%22M50%203C55%2028%2072%2045%2097%2050C72%2055%2055%2072%2050%2097C45%2072%2028%2055%203%2050C28%2045%2045%2028%2050%203Z%22%2F%3E%3C%2Fsvg%3E', key: 'gemini31Lite', detail: 'Дополнительная независимая оценка с небольшим бюджетом ответа.' },
  { name: 'Gemma 4 26B', model: 'Cloudflare Workers AI · @cf/google/gemma-4-26b-a4b-it', role: 'Аналитик и контроль качества', tone: 'green', logo: 'https://ai.google.dev/gemma/images/gemma_sq.png', key: 'gemma', detail: 'Независимо проверяет планы и код, выявляет риски, ошибки и недостающие тесты.' },
  { name: 'Qwen 3.8 27B', model: 'Cloudflare Workers AI · @cf/qwen/qwen3.8-27b', role: 'Основной разработчик', tone: 'violet', logo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22q%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%2335C7F3%22%2F%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%237568F6%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23B66BFF%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23q)%22%20fill-rule%3D%22evenodd%22%20d%3D%22M50%208a42%2042%200%201%200%200%2084a42%2042%200%201%200%200-84Zm0%2018a24%2024%200%201%201%200%2048a24%2024%200%201%201%200-48Z%22%2F%3E%3Cpath%20fill%3D%22url(%23q)%22%20d%3D%22m64%2064%2029%2029H75L55%2073z%22%2F%3E%3C%2Fsvg%3E', key: 'qwen', detail: 'Проектирует архитектуру, пишет и исправляет код.' },
  { name: 'Meta Muse Ember 1.1', model: 'OpenRouter · ' + OPENROUTER_MODEL, role: 'Независимый ревьюер Qwen · резервный разработчик', tone: 'orange', logo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Cpath d="M3 21C3 6 9 5 16 16S29 29 29 21 24 4 16 16 3 30 3 21Z" fill="none" stroke="%23558cff" stroke-width="3"/%3E%3C/svg%3E', key: 'north', detail: 'Проверяет изменения Qwen, ищет ошибки и риски. Если Qwen отключён, может самостоятельно выполнить разработку. Нужен ключ OpenRouter.' }
];


function CodeWorkspace() {
  const [branch, setBranch] = useState('main');
  const [branches, setBranches] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedPath, setSelectedPath] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [showDiff, setShowDiff] = useState(false);
  const [fileSha, setFileSha] = useState(null);
  const [newBranch, setNewBranch] = useState('ai-studio/my-changes');
  const [newFilePath, setNewFilePath] = useState('');
  const [creatingFile, setCreatingFile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function api(url, options) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Ошибка GitHub API.');
    return data;
  }

  async function loadWorkspace(nextBranch = branch) {
    setLoading(true);
    setError('');
    try {
      const [branchData, treeData] = await Promise.all([
        api('/api/github/branches'),
        api('/api/github/tree?ref=' + encodeURIComponent(nextBranch))
      ]);
      setBranches(branchData.branches || []);
      setFiles(treeData.files || []);
      setBranch(nextBranch);
      if (selectedPath && !(treeData.files || []).some(file => file.path === selectedPath)) {
        setSelectedPath('');
        setFileContent('');
        setFileSha(null);
      }
    } catch (err) {
      setError(err.message || 'Не удалось загрузить репозиторий.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadWorkspace('main'); }, []);

  async function openFile(path) {
    setSelectedPath(path);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await api('/api/github/file?ref=' + encodeURIComponent(branch) + '&path=' + encodeURIComponent(path));
      setFileContent(data.content);
      setOriginalContent(data.content);
      setShowDiff(false);
      setFileSha(data.sha);
    } catch (err) {
      setError(err.message || 'Не удалось открыть файл.');
    } finally {
      setBusy(false);
    }
  }

  async function createBranch() {
    const name = newBranch.trim();
    if (!name || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api('/api/github/branch', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ branch: name })
      });
      setNotice('Ветка создана. Теперь можно редактировать файлы, не затрагивая main.');
      await loadWorkspace(name);
    } catch (err) {
      setError(err.message || 'Не удалось создать ветку.');
    } finally {
      setBusy(false);
    }
  }

  async function saveFile() {
    if (!selectedPath || branch === 'main' || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await api('/api/github/file', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path: selectedPath, branch, content: fileContent, sha: fileSha, message: 'Update ' + selectedPath })
      });
      setFileSha(data.sha);
      setOriginalContent(fileContent);
      setShowDiff(false);
      setNotice('Изменения сохранены в ветку ' + branch + '. Коммит: ' + (data.commit || '').slice(0, 7));
      await loadWorkspace(branch);
    } catch (err) {
      setError(err.message || 'Не удалось сохранить файл.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteFile() {
    if (!selectedPath || branch === 'main' || busy) return;
    if (!window.confirm('Удалить файл ' + selectedPath + ' из ветки ' + branch + '?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api('/api/github/file', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path: selectedPath, branch, sha: fileSha })
      });
      setNotice('Файл ' + selectedPath + ' удалён из ветки ' + branch + '.');
      setSelectedPath('');
      setFileContent('');
      setOriginalContent('');
      setFileSha(null);
      setShowDiff(false);
      await loadWorkspace(branch);
    } catch (err) {
      setError(err.message || 'Не удалось удалить файл.');
    } finally {
      setBusy(false);
    }
  }

  async function createFile() {
    const path = newFilePath.trim();
    if (!path || branch === 'main' || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api('/api/github/file', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path, branch, content: '', sha: null, message: 'Create ' + path })
      });
      setNewFilePath('');
      setCreatingFile(false);
      setNotice('Новый файл создан в ветке ' + branch + '.');
      await loadWorkspace(branch);
      await openFile(path);
    } catch (err) {
      setError(err.message || 'Не удалось создать файл.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="code-workspace">
    <div className="code-workspace-heading">
      <div><div className="eyebrow">GITHUB WORKSPACE</div><h2>Код и файлы</h2><p>adadd89-sys / AI-Studio · изменения сохраняются отдельными коммитами</p></div>
      <button className="subtle-button" onClick={() => loadWorkspace(branch)} disabled={loading || busy}><RefreshCw size={14}/> Обновить</button>
    </div>
    <div className="repo-toolbar">
      <label><GitBranch size={15}/> Ветка
        <select value={branch} onChange={event => loadWorkspace(event.target.value)} disabled={busy}>
          {(branches.includes('main') ? branches : ['main', ...branches]).map(name => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <div className="branch-create"><input value={newBranch} onChange={event => setNewBranch(event.target.value)} aria-label="Название новой ветки"/><button onClick={createBranch} disabled={busy || !newBranch.trim()}><GitBranch size={14}/> Создать ветку</button></div>
    </div>
    {branch === 'main' && <div className="main-protection"><ShieldCheck size={15}/> Ветка main доступна только для чтения. Создайте отдельную ветку перед сохранением изменений.</div>}
    {error && <div className="task-error" role="alert">{error}</div>}
    {notice && <div className="workspace-notice">{notice}</div>}
    {loading ? <div className="workspace-empty">Загружаем список файлов GitHub…</div> :
      <div className="code-layout">
        <aside className="file-browser">
          <div className="file-browser-heading"><strong><FolderKanban size={14}/> Файлы репозитория</strong><button title="Создать файл" onClick={() => setCreatingFile(value => !value)} disabled={branch === 'main'}><Plus size={15}/></button></div>
          {creatingFile && <div className="new-file-row"><input value={newFilePath} onChange={event => setNewFilePath(event.target.value)} placeholder="папка/файл.js"/><button onClick={createFile} disabled={busy || !newFilePath.trim()}>Создать</button></div>}
          <div className="file-list">{files.map(file => <button key={file.path} className={selectedPath === file.path ? 'file-item selected' : 'file-item'} onClick={() => openFile(file.path)}><FileText size={13}/><span>{file.path}</span><small>{file.size ? Math.ceil(file.size / 1024) + ' KB' : ''}</small></button>)}</div>
          {!files.length && <div className="workspace-empty">Файлы не найдены.</div>}
        </aside>
        <section className="code-editor">
          <div className="editor-toolbar"><strong>{selectedPath || 'Выберите файл слева'}</strong><div className="editor-actions"><button onClick={() => setShowDiff(value => !value)} disabled={!selectedPath || busy}>{showDiff ? 'Редактор' : 'Сравнить'}</button><button className="delete-file-button" onClick={deleteFile} disabled={!selectedPath || branch === 'main' || busy}><X size={14}/> Удалить</button><button onClick={saveFile} disabled={!selectedPath || branch === 'main' || busy}><Save size={14}/> Сохранить в GitHub</button></div></div>
          {selectedPath ? (showDiff ? <div className="diff-view"><div className="diff-column"><strong>Версия в GitHub</strong><pre>{originalContent || ' '}</pre></div><div className="diff-column"><strong>Текущая версия</strong><pre>{fileContent || ' '}</pre></div></div> : <textarea spellCheck="false" value={fileContent} onChange={event => setFileContent(event.target.value)} readOnly={branch === 'main'} aria-label="Содержимое файла"/>) : <div className="workspace-empty editor-empty">Выберите текстовый файл, чтобы просмотреть или отредактировать его.</div>}
          {busy && <div className="editor-busy">Выполняем запрос…</div>}
        </section>
      </div>}
    <div className="workspace-footnote"><GitCommit size={13}/> Доступны просмотр, сравнение версий, создание, редактирование и удаление файлов, а также коммиты только в отдельной ветке.</div>
  </section>;
}

const DEFAULT_TEAM_SETTINGS = { intensity: 60, mode: 'normal', agents: { gemini: true, gemini38: false, gemini36: false, geminiLite: false, gemini31Lite: false, qwen: true, gemma: true, north: false } };

function readTeamSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('ai-studio-team-settings') || 'null');
    return { ...DEFAULT_TEAM_SETTINGS, ...(saved || {}), agents: { ...DEFAULT_TEAM_SETTINGS.agents, ...(saved?.agents || {}) } };
  } catch { return DEFAULT_TEAM_SETTINGS; }
}

function StudioHelp({ isOwner }) {
  const dialog = useRef(null);
  return <>
    <button type="button" className="icon-button" aria-label="Помощь" aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}><CircleHelp size={17} /></button>
    <dialog ref={dialog} className="studio-help" aria-labelledby="help-title">
      <h2 id="help-title">Как пользоваться AI Studio</h2>
      <p>В разделе «Чат с ИИ» задайте вопрос и укажите, в каком виде нужен ответ. Например, «Объясни эту ошибку простыми словами и предложи три способа её исправить».</p>
      {isOwner ? <>
        <p>Чтобы дать задание команде, откройте «Проекты», выберите проект и создайте задачу. Опишите ожидаемый результат и способ проверки.</p>
        <p>В чате нажмите «Передать команде» под ответом, проверьте текст и нажмите «Запустить команду». Ход командных задач и результаты доступны в разделе «Процессы».</p>
      </> : <p>Вам доступен чат. Проектами, файлами и доступом к GitHub управляет владелец студии.</p>}
      <form method="dialog"><button className="primary-button">Закрыть</button></form>
    </dialog>
  </>;
}

const checkLabels = {
  queued: 'В очереди', running: 'Проверяем…', ok: 'Работает', missing: 'Нет ключа или подключения',
  timeout: 'Время ожидания истекло', denied: 'Провайдер отклонил доступ', unavailable: 'Модель недоступна',
  limit: 'Превышен лимит', failure: 'Ошибка провайдера', empty: 'Нет ответа', unexpected: 'Ответ не прошёл проверку',
  different: 'Ответила другая модель', session: 'Войдите как владелец', network: 'Нет связи с сервером проверки'
};

function useAgentChecks() {
  const [results, setResults] = useState({});
  const [busy, setBusy] = useState(false);
  async function run(keys) {
    if (busy || !keys.length) return;
    setBusy(true);
    setResults(old => ({ ...old, ...Object.fromEntries(keys.map(key => [key, { status: 'queued' }])) }));
    const queue = [...keys];
    async function consume() {
      while (queue.length) {
        const agent = queue.shift();
        const update = value => setResults(old => ({ ...old, [agent]: value }));
        update({ status: 'running' });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 35000);
        try {
          const response = await fetch('/api/agents/check', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ agent }), signal: controller.signal
          });
          if ([401,403].includes(response.status)) update({ status: 'session' });
          else {
            const data = await response.json();
            if (!response.ok || data.agent !== agent || !Object.hasOwn(checkLabels, data.status)) throw new Error();
            update(data);
          }
        } catch {
          update({ status: controller.signal.aborted ? 'timeout' : 'network' });
        } finally { clearTimeout(timer); }
      }
    }
    try { await Promise.all([consume(), consume()]); }
    finally { setBusy(false); }
  }
  return { results, run, busy };
}

function AgentCheck({ agent, enabled, checks }) {
  const result = checks.results[agent.key];
  return <span className="agent-check">
    {enabled && <button type="button" disabled={checks.busy} aria-label={'Проверить ' + agent.name}
      onClick={() => checks.run([agent.key])}>Проверить</button>}
    <span role="status" data-check={enabled ? result?.status : undefined}>
      {!enabled ? 'Отключён' : result && <>
        {checkLabels[result.status]}{result.code ? ' · ' + result.code : ''}
        {result.example && ' · ' + result.example}
        {result.ms != null && ' · ' + result.ms + ' мс'}
        {result.model && <small>{result.model}</small>}
      </>}
    </span>
  </span>;
}

function App() {
  const checks = useAgentChecks();
  const [active, setActive] = useState('Обзор');
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ai-studio-tasks') || '[]').slice(0, 100); } catch { return []; }
  });
  const pollingJobs = useRef(new Set());
  const tasksRef = useRef(tasks);
  const buttonAudioRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [detailProjectId, setDetailProjectId] = useState('');
  const [projectDraft, setProjectDraft] = useState({ name: '', description: '', status: 'active' });
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [projectError, setProjectError] = useState('');
  const [projectBusy, setProjectBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taskError, setTaskError] = useState('');
  const [reviewFailure, setReviewFailure] = useState(null);
  const [agentExecutionDetails, setAgentExecutionDetails] = useState([]);
  const [lastPlan, setLastPlan] = useState(null);
  const [geminiHealth, setGeminiHealth] = useState(null);
  const [geminiCallStatus, setGeminiCallStatus] = useState(null);
  const [authState, setAuthState] = useState('checking');
  const [sessionRole, setSessionRole] = useState(null);
  const [sessionUserId, setSessionUserId] = useState(null);
  const [chatLoadedForUser, setChatLoadedForUser] = useState('');
  const [userRows, setUserRows] = useState([]);
  const [newTelegramUserId, setNewTelegramUserId] = useState('');
  const [usersError, setUsersError] = useState('');
  const [usersBusy, setUsersBusy] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [splashProgress, setSplashProgress] = useState(0);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [gemmaReview, setGemmaReview] = useState(null);
  const [qwenReview, setQwenReview] = useState(null);
  const [executionResult, setExecutionResult] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('');
  const [teamSettings, setTeamSettings] = useState(readTeamSettings);
  const [settingsNotice, setSettingsNotice] = useState('');
  const [usageEvents, setUsageEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ai-studio-usage-events') || '[]'); } catch { return []; }
  });
  const [usagePeriod, setUsagePeriod] = useState('today');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatStatus, setChatStatus] = useState('');
  const [chatGithubResult, setChatGithubResult] = useState(null);
  const chatThreadRef = useRef(null);

  useEffect(() => {
    if (!ambientEnabled) return undefined;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setAmbientEnabled(false);
      return undefined;
    }

    const audio = new AudioContextClass();
    const master = audio.createGain();
    master.gain.setValueAtTime(0, audio.currentTime);
    master.gain.setTargetAtTime(0.2, audio.currentTime, 2.8);
    master.connect(audio.destination);

    // Soft filtered space-noise bed.
    const noiseBuffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < noiseData.length; i += 1) {
      brown = (brown + 0.018 * (Math.random() * 2 - 1)) / 1.018;
      noiseData[i] = brown * 3.2;
    }
    const noise = audio.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = audio.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 360;
    const noiseGain = audio.createGain();
    noiseGain.gain.value = 0.13;
    noise.connect(noiseFilter).connect(noiseGain).connect(master);
    noise.start();

    // A slow, warm harmonic drone with very subtle upper tones.
    const pad = audio.createGain();
    pad.gain.value = 0.7;
    pad.connect(master);
    [55, 82.41, 110, 164.81, 220].forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const voiceGain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = index % 2 === 0 ? -3 : 3;
      voiceGain.gain.value = [0.09, 0.055, 0.035, 0.012, 0.006][index];
      oscillator.connect(voiceGain).connect(pad);
      oscillator.start();
    });

    const lfo = audio.createOscillator();
    const lfoGain = audio.createGain();
    lfo.frequency.value = 0.045;
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(pad.gain);
    lfo.start();

    // Try autoplay on launch; mobile browsers may require the first user gesture.
    audio.resume().catch(() => {});
    const unlockAudio = () => {
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      document.removeEventListener('pointerdown', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    };
    document.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    document.addEventListener('keydown', unlockAudio, { once: true });
    const handleVisibility = () => {
      if (document.hidden) audio.suspend().catch(() => {});
      else audio.resume().catch(() => {});
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      const now = audio.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.35);
      window.setTimeout(() => {
        audio.close().catch(() => {});
      }, 1400);
    };
  }, [ambientEnabled]);

  useEffect(() => {
    // A tiny synthesized neural chime for interface buttons (no external audio assets).
    const playButtonChime = event => {
      const button = event.target?.closest?.('button, [role="button"]');
      if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        let audio = buttonAudioRef.current;
        if (!audio || audio.state === 'closed') {
          audio = new AudioContextClass();
          buttonAudioRef.current = audio;
        }
        if (audio.state === 'suspended') audio.resume().catch(() => {});
        const now = audio.currentTime;
        const master = audio.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.075, now + 0.008);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        const filter = audio.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, now);
        filter.frequency.exponentialRampToValueAtTime(900, now + 0.15);
        filter.connect(master).connect(audio.destination);

        const fundamental = 620 + Math.random() * 100;
        [1, 1.504, 2.01].forEach((ratio, index) => {
          const oscillator = audio.createOscillator();
          const voice = audio.createGain();
          oscillator.type = index === 2 ? 'sine' : 'triangle';
          oscillator.frequency.setValueAtTime(fundamental * ratio, now);
          oscillator.frequency.exponentialRampToValueAtTime(fundamental * ratio * 0.72, now + 0.14);
          voice.gain.setValueAtTime(index === 0 ? 0.65 : index === 1 ? 0.2 : 0.08, now);
          oscillator.connect(voice).connect(filter);
          oscillator.start(now);
          oscillator.stop(now + 0.17);
        });
        master.gain.setValueAtTime(0.075, now + 0.008);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
        window.setTimeout(() => {
          master.disconnect();
          filter.disconnect();
        }, 260);
      } catch {
        // Audio is an enhancement; never interrupt button actions.
      }
    };

    document.addEventListener('click', playButtonChime, true);
    return () => {
      document.removeEventListener('click', playButtonChime, true);
      buttonAudioRef.current?.close().catch(() => {});
      buttonAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-studio-team-settings', JSON.stringify(teamSettings));
  }, [teamSettings]);

  useEffect(() => {
    localStorage.setItem('ai-studio-tasks', JSON.stringify(tasks.slice(0, 100)));
  }, [tasks]);

  useEffect(() => {
    if (!sessionUserId) return;
    setChatLoadedForUser('');
    try { setChatMessages(JSON.parse(localStorage.getItem('ai-studio-chat:' + sessionUserId) || '[]').slice(-24)); }
    catch { setChatMessages([]); }
    setChatLoadedForUser(sessionUserId);
  }, [sessionUserId]);

  useEffect(() => {
    if (!sessionUserId || chatLoadedForUser !== sessionUserId) return;
    localStorage.setItem('ai-studio-chat:' + sessionUserId, JSON.stringify(chatMessages.slice(-24)));
  }, [chatMessages, sessionUserId, chatLoadedForUser]);

  useEffect(() => {
    const thread = chatThreadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [chatMessages, chatStatus, chatLoading]);

  useEffect(() => {
    if (authState !== 'authenticated') return;
    let cancelled = false;
    fetch('/api/projects').then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить проекты.');
      if (!cancelled && Array.isArray(data.projects)) {
        setProjects(data.projects);
        setProjectDraft(current => current.name ? current : { name: '', description: '', status: 'active' });
      }
    }).catch(error => { if (!cancelled) setProjectError(error.message); });
    return () => { cancelled = true; };
  }, [authState]);

  useEffect(() => {
    if (authState !== 'authenticated') return;
    let cancelled = false;
    async function loadServerTasks() {
      try {
        const response = await fetch('/api/tasks');
        if (!response.ok) return;
        const data = await response.json();
        if (cancelled || !Array.isArray(data.tasks)) return;
        setTasks(current => {
          const merged = new Map(current.filter(item => item.jobId).map(item => [item.jobId, item]));
          for (const remote of data.tasks) {
            const local = merged.get(remote.jobId) || {};
            merged.set(remote.jobId, {
              ...local,
              ...remote,
              id: remote.jobId,
              time: local.time || new Date(remote.createdAt).toLocaleString('ru-RU'),
              result: remote.result || local.result,
              error: remote.error || local.error
            });
          }
          const withoutJobs = current.filter(item => !item.jobId);
          return [...merged.values(), ...withoutJobs]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 100);
        });
      } catch { /* Keep the local task history available when KV is temporarily unreachable. */ }
    }
    loadServerTasks();
    return () => { cancelled = true; };
  }, [authState]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    if (authState !== 'authenticated') return;
    let cancelled = false;
    async function refreshPendingTasks() {
      const pending = tasksRef.current.filter(item => item.jobId && ['queued', 'running'].includes(item.state));
      for (const item of pending) {
        if (cancelled || pollingJobs.current.has(item.jobId)) continue;
        pollingJobs.current.add(item.jobId);
        try {
          const response = await fetch('/api/execute/' + encodeURIComponent(item.jobId));
          const statusData = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(statusData.error || 'Не удалось восстановить статус задачи.');
          if (cancelled) return;
          if (statusData.task) setTasks(current => current.map(task => task.jobId === item.jobId ? { ...task, ...statusData.task } : task));
          if (statusData.status === 'complete') {
            const data = statusData.output?.data || null;
            const error = statusData.output?.httpStatus >= 400 || data?.error
              ? (data?.error || 'Команда ИИ завершилась с ошибкой.') : null;
            setTasks(current => current.map(task => task.jobId === item.jobId ? {
              ...task, state: error ? 'failed' : 'complete',
              status: error ? 'Ошибка выполнения' : data?.branch ? 'Код подготовлен' : 'Задача завершена',
              result: error ? null : data, error
            } : task));
          } else if (['errored', 'terminated'].includes(statusData.status)) {
            const message = statusData.error?.message || 'Асинхронная задача завершилась с ошибкой.';
            setTasks(current => current.map(task => task.jobId === item.jobId ? { ...task, state: 'failed', status: 'Ошибка выполнения', error: message } : task));
          } else {
            const nextState = statusData.status === 'queued' ? 'queued' : 'running';
            const nextLabel = nextState === 'queued' ? 'В очереди' : 'Выполняется';
            if (item.state !== nextState || item.status !== nextLabel) {
              setTasks(current => current.map(task => task.jobId === item.jobId ? { ...task, state: nextState, status: nextLabel } : task));
            }
          }
        } catch (error) {
          if (!cancelled) setTasks(current => current.some(task => task.jobId === item.jobId && task.lastStatusError !== error.message)
            ? current.map(task => task.jobId === item.jobId ? { ...task, lastStatusError: error.message } : task)
            : current);
        } finally {
          pollingJobs.current.delete(item.jobId);
        }
      }
    }
    refreshPendingTasks();
    const timer = setInterval(refreshPendingTasks, 10000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [authState]);

  useEffect(() => {
    localStorage.setItem('ai-studio-usage-events', JSON.stringify(usageEvents.slice(0, 300)));
  }, [usageEvents]);

  function updateTeamSetting(key, value) {
    setTeamSettings(current => ({ ...current, [key]: value }));
  }

  function toggleAgent(key, enabled) {
    setTeamSettings(current => {
      const agents = { ...current.agents, [key]: enabled };
      if (!agents.qwen && !agents.north) {
        setSettingsNotice('Нельзя отключить обоих разработчиков. Оставьте включённым Qwen или Muse Ember.');
        return current;
      }
      setSettingsNotice('');
      return { ...current, agents };
    });
  }

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const progress = Math.min(100, ((Date.now() - startedAt) / 9000) * 100);
      setSplashProgress(progress);
      if (progress >= 100) {
        window.clearInterval(timer);
        setSplashDone(true);
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const telegram = window.Telegram?.WebApp;
    if (telegram) {
      telegram.ready();
      telegram.expand();
      // Prevent Telegram's vertical swipe gesture from minimizing the Mini App
      // while the user scrolls the chat history. Keep the close button available.
      if (typeof telegram.disableVerticalSwipes === 'function') telegram.disableVerticalSwipes();
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/health').then(response => response.ok ? response.json() : Promise.reject(new Error('Health check failed'))),
      fetch('/api/session').then(response => response.ok ? response.json() : Promise.reject(new Error('Session check failed')))
    ]).then(async ([health, session]) => {
      if (!active) return;
      setGeminiHealth(health);
      if (session.authenticated) {
        const role = session.role || (session.isOwner ? 'owner' : 'user');
        setSessionRole(role); setSessionUserId(String(session.telegramUserId || ''));
        if (role !== 'owner') { setActive('Чат с ИИ'); setTeamSettings(current => ({ ...current, mode: 'chat' })); }
        setAuthState('authenticated'); return;
      }
      const telegram = window.Telegram?.WebApp;
      if (telegram?.initData && health.telegramAuthConfigured) {
        try {
          const response = await fetch('/api/telegram-login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: telegram.initData }) });
          if (response.ok) {
            const refreshed = await fetch('/api/session').then(result => result.json());
            if (active) {
              const role = refreshed.role || (refreshed.isOwner ? 'owner' : 'user');
              setSessionRole(role); setSessionUserId(String(refreshed.telegramUserId || ''));
              if (role !== 'owner') { setActive('Чат с ИИ'); setTeamSettings(current => ({ ...current, mode: 'chat' })); }
              setAuthState('authenticated');
            }
            return;
          }
        } catch { /* Fall back to the existing password login. */ }
      }
      if (active) setAuthState(health.passwordAuthConfigured ? 'login' : health.telegramAuthConfigured ? 'error' : 'setup');
    }).catch(() => { if (active) { setGeminiHealth({ ok: false, modelConfigured: false }); setAuthState('error'); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authState !== 'authenticated' || sessionRole !== 'owner') return;
    let cancelled = false;
    fetch('/api/users').then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить пользователей.');
      if (!cancelled) setUserRows(data.users || []);
    }).catch(error => { if (!cancelled) setUsersError(error.message); });
    return () => { cancelled = true; };
  }, [authState, sessionRole]);

  async function updateUserAccess(method, telegramUserId) {
    setUsersBusy(true); setUsersError('');
    try {
      const response = await fetch('/api/users', {
        method, headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ telegramUserId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось изменить доступ.');
      setUserRows(data.users || []);
      if (method === 'POST') setNewTelegramUserId('');
    } catch (error) { setUsersError(error.message); }
    finally { setUsersBusy(false); }
  }

  const greeting = useMemo(() => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date()), []);

  async function login(event) {
    event.preventDefault();
    if (!loginPassword || isLoggingIn) return;
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const response = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: loginPassword }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось войти.');
      setLoginPassword('');
      setAuthState('authenticated');
    } catch (error) { setLoginError(error.message || 'Ошибка входа.'); }
    finally { setIsLoggingIn(false); }
  }

  async function createProject(event) {
    event.preventDefault();
    const name = newProjectName.trim();
    if (!name || projectBusy) return;
    setProjectBusy(true);
    setProjectError('');
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, description: newProjectDescription.trim() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось создать проект.');
      setProjects(current => [data.project, ...current.filter(item => item.id !== data.project.id)]);
      setSelectedProjectId(data.project.id);
      setNewProjectName('');
      setNewProjectDescription('');
    } catch (error) {
      setProjectError(error.message || 'Не удалось создать проект.');
    } finally {
      setProjectBusy(false);
    }
  }

  async function updateProject(event) {
    event.preventDefault();
    if (!detailProjectId || projectBusy) return;
    setProjectBusy(true);
    setProjectError('');
    try {
      const response = await fetch('/api/projects/' + encodeURIComponent(detailProjectId), {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(projectDraft)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось обновить проект.');
      setProjects(current => current.map(item => item.id === data.project.id ? data.project : item));
      setProjectDraft({ name: data.project.name, description: data.project.description || '', status: data.project.status });
    } catch (error) {
      setProjectError(error.message || 'Не удалось обновить проект.');
    } finally {
      setProjectBusy(false);
    }
  }

  function prepareTeamTask(index) {
    const question = chatMessages[index - 1];
    const answer = chatMessages[index];
    if (sessionRole !== 'owner' || isSubmitting || question?.role !== 'user' || !answer?.content) return;
    if (task.trim() && !window.confirm('Заменить текущий черновик задачей из диалога?')) return;
    setTask(question.content + '\n\nПредложение из чата для проверки и реализации:\n' + answer.content);
    setTaskError('');
    updateTeamSetting('mode', 'normal');
    setActive('Обзор');
    requestAnimationFrame(() => document.querySelector('.task-panel textarea')?.focus());
  }

  async function submitTask(event, route) {
    event.preventDefault();
    const value = task.trim();
    if (!value || isSubmitting) return;
    setIsSubmitting(true);
    setTaskError('');
    setReviewFailure(null);
    setAgentExecutionDetails([]);
    if (route === 'chat' || sessionRole !== 'owner') {
      setChatLoading(true);
      setChatGithubResult(null);
      const chatLead = teamSettings.agents.gemini ? 'Gemini 4 Hydrogen' : teamSettings.agents.gemini38 ? 'Gemini 3.8 Flash' : teamSettings.agents.gemini36 ? 'Gemini 3.6 Flash' : teamSettings.agents.geminiLite ? 'Gemini 3.5 Flash-Lite' : teamSettings.agents.gemini31Lite ? 'Gemini 3.1 Flash-Lite' : teamSettings.agents.qwen ? 'Qwen' : teamSettings.agents.north ? 'Muse Ember' : 'Gemma';
      setChatStatus(chatLead + ' получает запрос и готовит ответ…');
      setChatMessages(current => [...current, { role: 'user', content: value }].slice(-24));
      try {
        const response = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: value, history: chatMessages, teamSettings }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Не удалось получить ответ агента.');
        setLastPlan(null);
        setExecutionResult(null);
        const reply = String(data.reply || 'Ответ не получен.');
        setChatGithubResult(data.github || null);
        const agentLabel = data.agentLabel || data.agent;
        const assistantMessageId = 'assistant-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
        setChatMessages(current => [...current, { id: assistantMessageId, role: 'assistant', content: '', agent: agentLabel }].slice(-24));
        setTask('');
        setChatStatus('Ответ получен · постепенно вывожу текст…');
        for (let index = 0; index < reply.length; index += 6) {
          const chunk = reply.slice(index, index + 6);
          setChatMessages(current => current.map(item => item.id === assistantMessageId
            ? { ...item, content: item.content + chunk }
            : item));
          await new Promise(resolve => setTimeout(resolve, 24));
        }
        const usedAgentNames = (data.agentsUsed || [data.agent]).map(key => ({
          gemini: 'Gemini 4 Hydrogen', gemini38: 'Gemini 3.8', gemini36: 'Gemini 3.6',
          geminiLite: 'Gemini Flash-Lite', gemini31Lite: 'Gemini 3.1 Flash-Lite',
          qwen: 'Qwen', gemma: 'Gemma', north: 'Muse Ember'
        }[key] || key));
        setChatStatus('Ответ готов · ' + usedAgentNames.join(' + ') +
          (data.consultationFailures ? ' · не ответили: ' + data.consultationFailures : ''));
        setUsageEvents(current => [{ id: Date.now(), at: new Date().toISOString(), mode: 'chat', intensity: teamSettings.intensity, agents: data.agentsUsed || [data.agent], requests: data.usage?.requests ?? 1, neurons: null, task: value.slice(0,160) }, ...current].slice(0,300));
        setReviewStatus(data.github ? 'Gemini подготовил изменения в GitHub и открыл Pull Request #' + data.github.number + '.' : 'Ответ получен от ' + agentLabel + '.');
      } catch (error) {
        setChatStatus('Не удалось получить ответ');
        setTaskError(error.message || 'Не удалось получить ответ.');
      } finally {
        setIsSubmitting(false);
        setChatLoading(false);
      }
      return;
    }
    const workflowSettings = teamSettings.mode === 'chat' ? { ...teamSettings, mode: 'normal' } : teamSettings;
    setLastPlan(null);
    setExecutionResult(null);
    setGemmaReview(null);
    setQwenReview(null);
    setReviewStatus(teamSettings.agents.gemini ? 'Gemini анализирует задачу и готовит технический план…' : 'Разработчик готовит изменения по базовому плану…');
    setGeminiCallStatus(null);
    let submittedJobId = null;
    let workflowFailed = false;
    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ task: value, teamSettings: workflowSettings, projectId: selectedProjectId || null })
      });
      const started = await response.json();
      if (!response.ok) throw new Error(started.error || 'Не удалось запустить задачу.');
      if (!started.jobId) throw new Error('Сервер не вернул идентификатор задачи.');
      submittedJobId = started.jobId;

      const jobRecord = {
        ...(started.task || {}),
        id: started.jobId, jobId: started.jobId, title: value,
        status: 'В очереди', state: 'queued', time: 'Только что',
        createdAt: new Date().toISOString(), teamSettings: workflowSettings, projectId: selectedProjectId || null, projectName: projects.find(item => item.id === selectedProjectId)?.name || null
      };
      setTasks(current => [jobRecord, ...current.filter(item => item.jobId !== started.jobId)].slice(0, 100));
      let data = null;
      let completed = false;
      for (let attempt = 0; attempt < EXECUTION_POLL_ATTEMPTS; attempt++) {
        await new Promise(resolve => setTimeout(resolve, EXECUTION_POLL_INTERVAL_MS));
        const statusResponse = await fetch('/api/execute/' + encodeURIComponent(started.jobId));
        const statusData = await statusResponse.json().catch(() => ({}));
        if (!statusResponse.ok) throw new Error(statusData.error || 'Не удалось получить статус задачи.');
        if (statusData.task) setTasks(current => current.map(item => item.jobId === started.jobId ? { ...item, ...statusData.task } : item));
        if (statusData.status === 'complete') {
          data = statusData.output?.data || null;
          if (!data) { workflowFailed = true; throw new Error('Workflow завершился без результата выполнения.'); }
          if (statusData.output?.httpStatus >= 400 || data.error) {
            workflowFailed = true;
            if (Array.isArray(data.usage?.agentResults) && data.usage.agentResults.length) {
              setAgentExecutionDetails(data.usage.agentResults);
            }
            if (data.review) setReviewFailure({
              summary: data.review.summary || 'Команда ревью обнаружила замечания.',
              issues: Array.isArray(data.review.issues) ? data.review.issues : [],
              northReview: data.review.northReview || null
            });
            throw new Error(data.error || 'Команда ИИ не смогла выполнить задачу.');
          }
          completed = true;
          break;
        }
        if (statusData.status === 'errored' || statusData.status === 'terminated') {
          workflowFailed = true;
          throw new Error(statusData.error?.message || 'Асинхронная задача завершилась с ошибкой.');
        }
        const nextState = statusData.status === 'queued' ? 'queued' : 'running';
        const nextLabel = nextState === 'queued' ? 'В очереди' : 'Выполняется';
        setTasks(current => current.some(item => item.jobId === started.jobId && (item.state !== nextState || item.status !== nextLabel))
          ? current.map(item => item.jobId === started.jobId ? { ...item, state: nextState, status: nextLabel } : item)
          : current);
        const activeNames = [];
        if (teamSettings.agents.gemini) activeNames.push('Gemini');
        if (teamSettings.agents.qwen) activeNames.push('Qwen');
        else activeNames.push('Meta Muse Ember 1.1');
        if (teamSettings.agents.gemma && teamSettings.intensity >= 50) activeNames.push('Gemma');
        if (teamSettings.agents.north && teamSettings.agents.qwen && teamSettings.intensity >= 50) activeNames.push('Muse Ember · ревью');
        setReviewStatus(statusData.status === 'queued'
          ? 'Задача в очереди Cloudflare Workflows…'
          : activeNames.join(', ') + ' выполняют задачу. Это может занять несколько минут…');
      }
      if (!completed) {
        setReviewStatus('Задача продолжает выполняться в фоне. Она сохранена в разделе «Процессы» и будет восстановлена при следующем открытии.');
        throw new Error('Задача продолжает выполняться в фоне. Её можно отслеживать в разделе «Процессы».');
      }
      if (Array.isArray(data.usage?.agentResults) && data.usage.agentResults.length) {
        setAgentExecutionDetails(data.usage.agentResults);
      } else {
        setAgentExecutionDetails([]);
      }
      const actualAgents = Array.isArray(data.agentsUsed) ? data.agentsUsed : [];
      setGeminiCallStatus(actualAgents.includes('gemini') ? true : null);
      const plan = data.plan || { summary: data.summary || 'Задача проанализирована', steps: [], risks: [], questions: [] };
      setLastPlan({
        title: value,
        ...plan,
        model: data.model || 'Gemini',
        primaryModel: data.primaryModel || data.model || 'Gemini',
        fallbackUsed: Boolean(data.fallbackUsed)
      });
      setExecutionResult(data);
      setUsageEvents(current => [{
        id: Date.now(), at: new Date().toISOString(), mode: workflowSettings.mode,
        intensity: teamSettings.intensity, agents: actualAgents,
        requests: data.usage?.requests ?? null, neurons: data.usage?.neurons ?? null,
        task: value.slice(0, 160)
      }, ...current].slice(0, 300));
      setQwenReview(actualAgents.includes('qwen') || actualAgents.includes('north') ? { ok: true, review: data.qwenReview || 'Изменения подготовлены.' } : null);
      setGemmaReview(actualAgents.includes('gemma') ? { ok: true, review: data.gemmaReview || 'Проверка завершена.' } : null);
      const count = (data.filesChanged || []).length;
      const developerName = actualAgents.includes('qwen') ? 'Qwen' : actualAgents.includes('north') ? 'Meta Muse Ember 1.1' : 'разработчик';
      setReviewStatus(data.branch
        ? 'Проверка пройдена. ' + developerName + ' подготовил ' + count + ' файл(ов) в отдельной GitHub-ветке.'
        : 'Анализ завершён. Изменения файлов не потребовались.');
      setTasks(current => current.map(item => item.jobId === started.jobId ? {
        ...item, state: 'complete', status: data.branch ? 'Код подготовлен' : 'Задача завершена',
        result: data, error: null
      } : item));
      setTask('');
      setActive('Процессы');
    } catch (error) {
      setGeminiCallStatus(null);
      if (submittedJobId) setTasks(current => current.map(item => item.jobId === submittedJobId && item.state !== 'complete'
        ? { ...item, state: workflowFailed ? 'failed' : 'running',
            status: workflowFailed ? 'Ошибка выполнения' : 'Выполняется',
            error: error.message || 'Не удалось связаться с командой ИИ.' }
        : item));
      setTaskError(error.message || 'Не удалось связаться с командой ИИ.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const title = active === 'Обзор' ? 'Рабочее пространство' : active;
  const usageCutoff = usagePeriod === 'today' ? new Date(new Date().setHours(0,0,0,0)) : usagePeriod === 'week' ? new Date(Date.now() - 7 * 86400000) : new Date(Date.now() - 30 * 86400000);
  const visibleUsage = usageEvents.filter(item => new Date(item.at) >= usageCutoff);
  const trackedRequests = visibleUsage.reduce((sum, item) => sum + (Number.isFinite(item.requests) ? item.requests : (item.agents?.length || 0)), 0);
  const trackedNeurons = visibleUsage.reduce((sum, item) => sum + (Number.isFinite(item.neurons) ? item.neurons : 0), 0);
  if (!splashDone || authState === 'checking') {
    const checks = [
      { label: 'Подготовка к работе', detail: 'Инициализация рабочего пространства', done: splashProgress >= 18 },
      { label: 'Проверка ИИ-агентов', detail: geminiHealth ? 'Конфигурация провайдеров получена' : 'Проверяем доступность конфигурации', done: Boolean(geminiHealth) },
      { label: 'Готовность к анализу данных', detail: 'Подготовка аналитических модулей', done: splashProgress >= 66 },
      { label: 'Проверка авторизации Telegram', detail: authState === 'authenticated' ? 'Личность подтверждена' : authState === 'checking' ? 'Проверяем подпись Telegram' : 'Проверка завершена · доступ ограничен владельцем', done: authState !== 'checking', failed: authState !== 'checking' && authState !== 'authenticated' }
    ];
    return <div className="startup-screen">
      <div className="startup-grid" aria-hidden="true" />
      <div className="startup-particles" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <div className="startup-core" aria-hidden="true"><div className="startup-orbit startup-orbit-a"/><div className="startup-orbit startup-orbit-b"/><div className="startup-orbit startup-orbit-c"/><div className="startup-logo"><BrainCircuit size={48} strokeWidth={1.35}/></div><span className="startup-node node-a"/><span className="startup-node node-b"/><span className="startup-node node-c"/><span className="startup-node node-d"/></div>
      <div className="startup-brand"><span>AI STUDIO</span><i>INTELLIGENCE WORKSPACE</i></div>
      <div className="startup-copy"><div className="startup-eyebrow"><span/> SYSTEM INITIALIZATION</div><h1>Подготовка к работе</h1><p>Запускаем интеллектуальную среду и проверяем защищённое соединение</p></div>
      <div className="startup-checks">{checks.map((check,index)=><div className={'startup-check ' + (check.done ? (check.failed ? 'is-failed' : 'is-done') : 'is-pending')} key={check.label}><span className="startup-check-icon">{check.done ? (check.failed ? '!' : '✓') : <i/>}</span><span className="startup-check-copy"><strong>{check.label}</strong><small>{check.detail}</small></span><span className="startup-check-state">{check.done ? (check.failed ? 'ОГРАНИЧЕНО' : 'ГОТОВО') : 'В ПРОЦЕССЕ'}</span></div>)}</div>
      <div className="startup-progress"><div><span>ИНИЦИАЛИЗАЦИЯ СИСТЕМЫ</span><strong>{Math.round(splashProgress)}%</strong></div><div className="startup-progress-track"><i style={{width: splashProgress + '%'}}/></div></div>
      <div className="startup-footer"><span>SECURE SESSION</span><span>AI CORE <i/></span></div>
    </div>;
  }
  if (authState !== 'authenticated') {
    return <div className="login-screen"><form className="login-card" onSubmit={login}><div className="brand-mark"><BrainCircuit size={22} /></div><div className="eyebrow">ЗАЩИЩЁННЫЙ ДОСТУП</div><h1>AI Studio</h1><p>{authState === 'checking' ? 'Проверяем авторизацию…' : authState === 'setup' ? 'Авторизация ещё не настроена. Добавьте APP_PASSWORD и SESSION_SECRET в секреты Cloudflare Worker.' : authState === 'error' ? 'Не удалось подтвердить Telegram-вход. Откройте Mini App через Telegram или настройте парольный вход.' : 'Введите личный пароль, чтобы открыть рабочее пространство.'}</p>{authState === 'login' && <><input type="password" autoComplete="current-password" value={loginPassword} onChange={event => setLoginPassword(event.target.value)} placeholder="Пароль доступа" /><button className="primary-button" type="submit" disabled={!loginPassword || isLoggingIn}>{isLoggingIn ? 'Входим…' : 'Войти'} <Send size={15} /></button></>}{loginError && <div className="task-error">{loginError}</div>}</form></div>;
  }
  return (
    <div className="app-shell">
      <div className="cpu-ambient" aria-hidden="true"><div className="cpu-orbit orbit-one"/><div className="cpu-orbit orbit-two"/><div className="cpu-chip"><span>AI</span><small>NEURAL CORE</small></div>{Array.from({ length: 12 }, (_, index) => <i className={'cpu-signal signal-' + index} key={index}/>)}</div>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><BrainCircuit size={21} /></div>
          <div><strong>AI STUDIO</strong><span>Команда цифровых решений</span></div>
        </div>
        <div className="workspace-switch">
          <div className="workspace-icon">A</div>
          <div className="workspace-name"><strong>Моя студия</strong><span>Личное пространство</span></div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="navigation">
          {navigation.filter(item => sessionRole === 'owner' || item.label === 'Чат с ИИ').map(item => {
            const Icon = item.icon;
            return <button key={item.label} className={active === item.label ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(item.label); updateTeamSetting('mode', item.label === 'Чат с ИИ' ? 'chat' : 'normal'); }}>
              <Icon size={17} /><span>{item.label}</span>{item.label === 'Процессы' && tasks.length > 0 && <i>{tasks.length}</i>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          {sessionRole === 'owner' && <button className="nav-item" onClick={() => { setActive('Настройки'); updateTeamSetting('mode','normal'); }}><Settings2 size={17} /><span>Настройки</span></button>}
          {sessionRole === 'owner' && <div className="github-card">
            <div className="github-top"><GitBranch size={15} /><span>GitHub workspace</span><span className="online-dot" /></div>
            <strong>adadd89-sys / AI-Studio</strong>
            <small>Ветка main</small>
          </div>}
          <div className="profile"><div className="profile-avatar">{sessionRole === 'owner' ? 'Р' : 'У'}</div><div><strong>{sessionRole === 'owner' ? 'Руководитель' : 'Пользователь'}</strong><span>{sessionRole === 'owner' ? 'Владелец студии' : 'Ограниченный доступ'}</span></div></div>
        </div>
      </aside>

      <main className={active === 'Чат с ИИ' ? "main-area chat-active" : "main-area"}>
        <header className="topbar">
          <div className="breadcrumbs"><span>AI Studio</span><ChevronRight size={14} /><strong>{title}</strong></div>
          <div className="topbar-right"><span className="date-label">{greeting}</span><button className={"ambient-toggle " + (ambientEnabled ? "is-on" : "")} type="button" aria-pressed={ambientEnabled} aria-label={ambientEnabled ? "Выключить космический фон" : "Включить космический фон"} title={ambientEnabled ? "Выключить космический фон" : "Включить космический фон"} onClick={() => setAmbientEnabled(value => !value)}>{ambientEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>}<span>{ambientEnabled ? "Звук включён" : "Звук"}</span></button><StudioHelp isOwner={sessionRole === 'owner'} /><div className="top-avatar">{sessionRole === 'owner' ? 'Р' : 'У'}</div></div>
        </header>

        <div className={active === 'Чат с ИИ' ? "page-content chat-content" : "page-content"}>
          {active === 'Пользователи' && sessionRole === 'owner' ? <section className="settings-page">
            <div className="section-heading"><div><div className="eyebrow">ДОСТУП К TELEGRAM MINI APP</div><h2>Пользователи</h2></div><Users size={22}/></div>
            <div className="settings-card">
              <div className="settings-title"><div><strong>Добавить пользователя</strong><span>Укажите числовой Telegram ID. Пользователь сможет войти через Telegram и общаться с ИИ, но не получит доступ к коду или GitHub.</span></div></div>
              <form className="project-edit-form" onSubmit={event => { event.preventDefault(); updateUserAccess('POST', newTelegramUserId.trim()); }}>
                <label>Telegram ID<input inputMode="numeric" pattern="[0-9]{1,20}" value={newTelegramUserId} onChange={event => setNewTelegramUserId(event.target.value.replace(/\D/g, '').slice(0,20))} placeholder="Например, 123456789" required /></label>
                <button className="primary-button" type="submit" disabled={usersBusy || !/^\d{1,20}$/.test(newTelegramUserId)}>{usersBusy ? 'Сохраняем…' : 'Выдать доступ'} <Plus size={15}/></button>
              </form>
              {usersError && <div className="task-error" role="alert">{usersError}</div>}
            </div>
            <div className="settings-card">
              <div className="settings-title"><div><strong>Разрешённые аккаунты</strong><span>{userRows.length} пользователей</span></div></div>
              {userRows.length ? <div className="process-list">{userRows.map(user => <article className="process-card" key={user.telegramUserId}>
                <div className="process-card-heading"><div><strong>Telegram ID: {user.telegramUserId}</strong><small>Роль: обычный пользователь · Добавлен {user.addedAt ? new Date(user.addedAt).toLocaleString('ru-RU') : 'ранее'}</small></div><button className="subtle-button" type="button" disabled={usersBusy} onClick={() => updateUserAccess('DELETE', user.telegramUserId)}>Отозвать доступ</button></div>
              </article>)}</div> : <p className="settings-note">Пока никто не добавлен.</p>}
            </div>
          </section> : null}
          {active === 'Чат с ИИ' ? <section className="task-panel chat-mode chat-page">
            <div className="chat-page-heading"><div><div className="eyebrow"><MessageCircle size={14}/> ЛИЧНЫЙ ДИАЛОГ</div><h1>Чат с ИИ</h1><p>{sessionRole === 'owner' ? 'Общение, анализ проекта и работа с GitHub через Gemini' : 'Личный диалог с командой ИИ'}</p></div><div className="chat-agent-indicator"><span className="working-pulse"/>{teamSettings.agents.gemini ? 'Gemini · основной агент' : teamSettings.agents.qwen ? 'Qwen · основной агент' : 'Активный агент'}</div></div>
            <div className="chat-thread" ref={chatThreadRef} aria-live="polite">
              {chatMessages.length === 0 && <div className="chat-empty"><div className="chat-empty-orb"><BrainCircuit size={25}/></div><strong>С чего начнём?</strong><span>Напишите сообщение — ИИ ответит прямо здесь.</span></div>}
              {chatMessages.map((item,index) => <div key={index} className={'chat-message ' + item.role}><span>{item.role === 'user' ? 'Вы' : item.agent || 'AI Studio'}</span><p>{item.content || (item.role === 'assistant' ? <span className="typing-dots"><i/><i/><i/></span> : '')}</p>
                {sessionRole === 'owner' && item.role === 'assistant' && item.content && chatMessages[index - 1]?.role === 'user' &&
                  <button className="subtle-button chat-handoff" type="button" disabled={isSubmitting}
                    onClick={() => prepareTeamTask(index)}><Users size={15}/> Передать команде</button>}
              </div>)}
              {(chatLoading || chatStatus) && <div className={'chat-working ' + (chatLoading ? '' : chatStatus.startsWith('Не удалось') ? 'error' : 'complete')} role="status"><span className={chatLoading ? 'working-pulse' : chatStatus.startsWith('Не удалось') ? 'working-error' : 'working-check'}>{chatLoading ? '' : chatStatus.startsWith('Не удалось') ? '!' : '✓'}</span><span>{chatStatus || 'Модель готовит ответ…'}</span></div>}
            </div>
            {chatGithubResult && <div className="workspace-notice chat-github-result"><strong>Изменения подготовлены в GitHub · PR #{chatGithubResult.number}</strong><a href={chatGithubResult.url} target="_blank" rel="noreferrer">Открыть Pull Request ↗</a><small>Изменения находятся в отдельной ветке и не попали в main.</small></div>}
            <form onSubmit={event => submitTask(event, 'chat')} className="chat-composer chatgpt-composer">
              <textarea value={task} onChange={e => setTask(e.target.value)} placeholder="Напишите сообщение…" rows={1}/>
              <button className="chat-send-button" type="submit" aria-label="Отправить сообщение" disabled={!task.trim() || chatLoading}>{chatLoading ? <span className="chat-send-spinner"/> : <Send size={17}/>}</button>
            </form>
            {taskError && <div className="task-error" role="alert">{taskError}</div>}
          </section> : active === 'Проекты' ? <section className="projects-page">
            <div className="section-heading"><div><div className="eyebrow">ОБЩИЕ ДАННЫЕ · TELEGRAM CLOUD</div><h2>{detailProjectId ? 'Карточка проекта' : 'Мои проекты'}</h2></div><FolderKanban size={22}/></div>
            {detailProjectId ? (() => {
              const project = projects.find(item => item.id === detailProjectId);
              const projectTasks = tasks.filter(item => item.projectId === detailProjectId).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
              if (!project) return <div className="settings-card"><p className="settings-note">Проект не найден или ещё загружается.</p><button className="subtle-button" onClick={() => setDetailProjectId('')}>К списку проектов</button></div>;
              return <div className="project-detail">
                <button className="subtle-button project-back" type="button" onClick={() => { setDetailProjectId(''); setProjectError(''); }}>‹ Все проекты</button>
                <div className="project-detail-overview settings-card">
                  <div className="project-card-heading"><div><div className="eyebrow">PROJECT · {project.id.slice(0, 8)}</div><h3>{project.name}</h3></div><span className={'process-state ' + (project.status === 'completed' ? 'success' : 'pending')}>{project.status === 'completed' ? 'Завершён' : project.status === 'paused' ? 'На паузе' : 'Активен'}</span></div>
                  <div className="project-detail-stats"><div><strong>{project.taskCount || 0}</strong><span>Всего задач</span></div><div><strong>{projectTasks.filter(item => item.state === 'complete').length}</strong><span>Завершено</span></div><div><strong>{projectTasks.filter(item => item.state === 'failed').length}</strong><span>С ошибками</span></div></div>
                  <p className="settings-note">Создан {new Date(project.createdAt).toLocaleString('ru-RU')} · Обновлён {new Date(project.updatedAt).toLocaleString('ru-RU')}</p>
                </div>
                <form className="settings-card project-edit-form" onSubmit={updateProject}>
                  <div className="settings-title"><div><strong>Настройки проекта</strong><span>Название, описание и жизненный цикл проекта.</span></div></div>
                  <label>Название<input value={projectDraft.name} onChange={event => setProjectDraft(current => ({ ...current, name: event.target.value }))} maxLength={100} required /></label>
                  <label>Описание<textarea value={projectDraft.description} onChange={event => setProjectDraft(current => ({ ...current, description: event.target.value }))} rows={3} maxLength={1000}/></label>
                  <label>Статус<select value={projectDraft.status} onChange={event => setProjectDraft(current => ({ ...current, status: event.target.value }))}><option value="active">Активен</option><option value="paused">На паузе</option><option value="completed">Завершён</option></select></label>
                  <button className="primary-button" type="submit" disabled={projectBusy || !projectDraft.name.trim()}>{projectBusy ? 'Сохраняем…' : 'Сохранить изменения'} <Save size={14}/></button>
                  {projectError && <div className="task-error" role="alert">{projectError}</div>}
                </form>
                <div className="project-activity settings-card">
                  <div className="settings-title"><div><strong>Задачи и история работы</strong><span>Все процессы, привязанные к этому проекту.</span></div><span>{projectTasks.length} записей</span></div>
                  {projectTasks.length ? <div className="process-list">{projectTasks.map(item => <article className="process-card" key={item.jobId || item.id}>
                    <div className="process-card-heading"><div><strong>{item.title}</strong><small>{item.createdAt ? new Date(item.createdAt).toLocaleString('ru-RU') : item.time}</small></div><span className={'process-state ' + (item.state === 'complete' ? 'success' : item.state === 'failed' ? 'error' : 'pending')}>{item.status || 'Статус неизвестен'}</span></div>
                    {item.error && <p className="process-error">{item.error}</p>}
                    {item.result?.summary && <p className="process-summary">{item.result.summary}</p>}
                    {item.result?.branch && <div className="process-links"><a href={'https://github.com/adadd89-sys/AI-Studio/tree/' + item.result.branch} target="_blank" rel="noreferrer">Ветка с результатом ↗</a><a href={'https://github.com/adadd89-sys/AI-Studio/compare/main...' + item.result.branch} target="_blank" rel="noreferrer">Сравнить изменения ↗</a></div>}
                    {item.jobId && <small className="process-hint">ID задачи: {item.jobId}</small>}
                  </article>)}</div> : <p className="settings-note">Пока нет задач. Создайте первую задачу из этого проекта — её результат появится здесь.</p>}
                  <button className="primary-button" type="button" onClick={() => { setSelectedProjectId(project.id); setActive('Обзор'); }}>Создать задачу в проекте <Plus size={14}/></button>
                </div>
              </div>;
            })() : <>
              <form className="settings-card" onSubmit={createProject}>
                <div className="settings-title"><div><strong>Создать проект</strong><span>Проекты сохраняются на сервере и доступны с других устройств через Telegram.</span></div></div>
                <input value={newProjectName} onChange={event => setNewProjectName(event.target.value)} placeholder="Название проекта" maxLength={100} required />
                <textarea value={newProjectDescription} onChange={event => setNewProjectDescription(event.target.value)} placeholder="Краткое описание (необязательно)" rows={2} maxLength={1000} />
                <button className="primary-button" type="submit" disabled={!newProjectName.trim() || projectBusy}>{projectBusy ? 'Сохраняем…' : 'Создать проект'} <Plus size={15}/></button>
                {projectError && <div className="task-error" role="alert">{projectError}</div>}
              </form>
              {projects.length ? <div className="project-grid">{projects.map(project => <article className="settings-card project-card" key={project.id}>
                <div className="project-card-heading"><strong>{project.name}</strong><span className={'process-state ' + (project.status === 'completed' ? 'success' : 'pending')}>{project.status === 'completed' ? 'Завершён' : project.status === 'paused' ? 'На паузе' : 'Активен'}</span></div>
                {project.description && <p>{project.description}</p>}
                <div className="project-meta"><span>Задач: {project.taskCount || 0}</span><span>Обновлён {new Date(project.updatedAt).toLocaleDateString('ru-RU')}</span></div>
                <div className="project-card-actions"><button className="subtle-button" type="button" onClick={() => { setDetailProjectId(project.id); setProjectDraft({ name: project.name, description: project.description || '', status: project.status || 'active' }); setProjectError(''); }}>Открыть проект <ChevronRight size={14}/></button><button className="subtle-button" type="button" onClick={() => { setSelectedProjectId(project.id); setActive('Обзор'); }}>Новая задача <Plus size={14}/></button></div>
              </article>)}</div> : <div className="settings-card"><strong>Проектов пока нет</strong><p className="settings-note">Создайте первый проект. Затем можно привязывать к нему задачи и вести общую историю.</p></div>}
            </>}
          </section> : active === 'Процессы' ? <section className="processes-page">
            <div className="section-heading"><div><div className="eyebrow">ИСТОРИЯ И ВЫПОЛНЕНИЕ</div><h2>Задачи и процессы</h2></div><button className="subtle-button" onClick={() => setActive('Обзор')}>Новая задача <Plus size={15}/></button></div>
            {tasks.length === 0 ? <div className="settings-card"><strong>История пока пуста</strong><p className="settings-note">Запущенные задачи будут автоматически сохраняться на этом устройстве. Если закрыть Telegram, после возвращения AI Studio восстановит проверку их статусов.</p></div> :
              <div className="process-list">{tasks.map(item => <article className="process-card" key={item.id}>
                <div className="process-card-heading"><div><strong>{item.title}</strong><small>{item.createdAt ? new Date(item.createdAt).toLocaleString('ru-RU') : item.time}</small></div>
                  <span className={'process-state ' + (item.state === 'complete' ? 'success' : item.state === 'failed' ? 'error' : 'pending')}>{item.status}</span>
                </div>
                {item.stageLabel && <p className="process-hint">Этап: {item.stageLabel}</p>}
                {item.agents && <p className="process-hint">Агенты: {Object.entries(item.agents).map(([key, state]) => ({ gemini: "Gemini 4 Hydrogen", gemini38: "Gemini 3.8", gemini36: "Gemini 3.6", geminiLite: "Gemini Flash-Lite", gemini31Lite: "Gemini 3.1 Flash-Lite", qwen: "Qwen", gemma: "Gemma", north: "Muse Ember" }[key] + " — " + state)).join(" · ")}</p>}
                {item.events?.length > 0 && <details className="process-hint"><summary>Журнал работы команды ({item.events.length})</summary><ol>{item.events.slice().reverse().map(event => <li key={event.id}>{new Date(event.at).toLocaleTimeString("ru-RU")} · {event.label}</li>)}</ol></details>}
                {item.error && <p className="process-error">{item.error}</p>}
                {item.result?.summary && <p className="process-summary">{item.result.summary}</p>}
                {item.result?.delegation?.length > 0 && <div className="process-agent-results">
                  <strong>Назначения и результаты исполнителей</strong>
                  {item.result.delegation.map((entry, index) => <div className="process-agent-result" key={entry.agent + index}>
                    <span><b>{({ gemini: "Gemini", qwen: "Qwen", north: "Muse Ember", gemma: "Gemma" }[entry.agent] || entry.agent)}</b>{entry.files?.length ? " · файлы: " + entry.files.join(", ") : " · файлы не изменялись"}</span>
                    {entry.summary && <p>{entry.summary}</p>}
                    {entry.task && <small>{entry.task}</small>}
                  </div>)}
                </div>}
                {item.result?.agentsUsed?.length > 0 && <p className="process-hint">Фактически вызваны: {item.result.agentsUsed.map(key => ({ gemini: "Gemini", gemini38: "Gemini 3.8", gemini36: "Gemini 3.6", geminiLite: "Gemini Flash-Lite", gemini31Lite: "Gemini 3.1 Flash-Lite", qwen: "Qwen", north: "Muse Ember", gemma: "Gemma" }[key] || key)).join(" · ")}</p>}
                {item.result?.qwenReview && <p className="process-hint">Проверка Qwen: {item.result.qwenReview}</p>}
                {item.result?.gemmaReview && <p className="process-hint">Проверка Gemma: {typeof item.result.gemmaReview === "string" ? item.result.gemmaReview : item.result.gemmaReview.summary || "Результат получен"}</p>}
                {item.result?.northReview && <p className="process-hint">Проверка Muse Ember: {typeof item.result.northReview === "string" ? item.result.northReview : item.result.northReview.summary || "Результат получен"}</p>}
                {item.result?.pullRequest?.url && <div className="process-links"><a href={item.result.pullRequest.url} target="_blank" rel="noreferrer">Открыть PR #{item.result.pullRequest.number} ↗</a></div>}
                {item.result?.pullRequestError && <p className="process-error">PR не создан: {item.result.pullRequestError}</p>}
                {item.result?.branch && <div className="process-links"><a href={'https://github.com/adadd89-sys/AI-Studio/tree/' + item.result.branch} target="_blank" rel="noreferrer">Открыть ветку GitHub ↗</a><a href={'https://github.com/adadd89-sys/AI-Studio/compare/main...' + item.result.branch} target="_blank" rel="noreferrer">Сравнить изменения ↗</a></div>}
                {item.jobId && ['queued','running'].includes(item.state) && <small className="process-hint">ID: {item.jobId} · Статус обновляется автоматически</small>}
              </article>)}</div>}
            <p className="settings-note">История синхронизируется с сервером для Telegram-аккаунта; локальная копия помогает сохранить доступ при временной недоступности сети.</p>
          </section> : active === 'Код и файлы' ? <CodeWorkspace /> : (active === 'Настройки' || active === 'Команда ИИ') ? <section className="settings-page">
            <div className="section-heading"><div><div className="eyebrow">УПРАВЛЕНИЕ КОМАНДОЙ</div><h2>Настройки AI Studio</h2></div><Gauge size={22}/></div>
            <div className="settings-card"><div className="settings-title"><div><strong>Интенсивность работы</strong><span>Влияет на длину ответов и глубину проверки. Число вызовов зависит от включённых агентов.</span></div><b>{teamSettings.intensity}%</b></div>
              <input className="intensity-slider" type="range" min="0" max="100" step="5" value={teamSettings.intensity} onChange={event => updateTeamSetting('intensity', Number(event.target.value))} disabled={teamSettings.mode === 'max'}/>
              <div className="slider-labels"><span>Экономно</span><span>Сбалансированно</span><span>Максимум</span></div>
              <p className="settings-note">Интенсивность меняет размер ответов и глубину проверки, а не отключает базовые вызовы. Даже на 0% выбранный руководитель (Gemini, если включён) и один разработчик выполняют свои обязательные этапы.</p>
              <div className="mode-options"><button className={teamSettings.mode === 'chat' ? 'mode-option selected' : 'mode-option'} onClick={() => updateTeamSetting('mode','chat')}><MessageCircle size={16}/><strong>Общение</strong><span>Диалог и GitHub-инструменты Gemini</span></button><button className={teamSettings.mode === 'normal' ? 'mode-option selected' : 'mode-option'} onClick={() => updateTeamSetting('mode','normal')}><Gauge size={16}/><strong>Обычная работа</strong><span>План, выполнение и нужные проверки</span></button><button className={teamSettings.mode === 'max' ? 'mode-option selected' : 'mode-option'} onClick={() => { updateTeamSetting('mode','max'); updateTeamSetting('intensity',100); }}><Zap size={16}/><strong>Максимальная нагрузка</strong><span>100% интенсивность и глубокая проверка. Участвуют только включённые агенты</span></button></div>
            </div>
            <div className="settings-card"><div className="settings-title"><div><strong>Участие агентов</strong><span>Отключённый агент не должен получать запросы</span></div></div>
              {sessionRole === 'owner' && <div className="agent-check-controls">
                <button className="primary-button" type="button" disabled={checks.busy}
                  onClick={() => checks.run(agents.filter(a => teamSettings.agents[a.key]).map(a => a.key))}>
                  {checks.busy ? 'Проверяем агентов…' : 'Проверить всех агентов'}
                </button>
                <p className="settings-note">По одному запросу на включённую модель без переключения на резерв. Проверка расходует квоту провайдера. Код и переписка не отправляются.</p>
              </div>}
              <div className="agent-toggle-list">{agents.map(agent => { const enabled = Boolean(teamSettings.agents[agent.key]); return <div className="agent-toggle" key={agent.key}><img className="agent-logo" src={agent.logo} alt={agent.name + ' logo'} loading="lazy"/><span className="agent-toggle-copy"><strong>{agent.name}</strong><small>{agent.model}</small><small className="agent-role-setting">{agent.role}</small>
                {sessionRole === 'owner' && <AgentCheck agent={agent} enabled={enabled} checks={checks} />}
              </span><button type="button" disabled={checks.busy} className={'agent-switch ' + (enabled ? 'is-on' : '')} role="switch" aria-checked={enabled} aria-label={(enabled ? 'Выключить ' : 'Включить ') + agent.name} onClick={() => toggleAgent(agent.key, !enabled)}><span className="agent-switch-knob"/><span className="agent-switch-state">{enabled ? 'Вкл' : 'Выкл'}</span></button></div>; })}</div>
              <p className="settings-note">Qwen — основной разработчик. Muse Ember при включённом Qwen работает независимым ревьюером и не блокирует сохранение изменений, если сам не смог проверить результат. Если Qwen выключен, Muse Ember становится разработчиком. Gemma и выбранные Gemini 3.x также выполняют независимое ревью при интенсивности от 50%; от 80% команда может сделать одну попытку исправления после замечаний успешных проверок. Gemini 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite и 3.1 Flash-Lite используют GEMINI_API_KEY. Дополнительные Gemini-ревьюеры по умолчанию выключены, чтобы беречь бесплатные квоты. Google может взимать плату, если проект API подключён к платному тарифу или включены платные инструменты; бесплатный тариф имеет ограничения.</p>
              {settingsNotice && <p className="task-error" role="alert">{settingsNotice}</p>}
            </div>
            <div className="settings-save-note"><Check size={15}/> Настройки сохраняются на этом устройстве и применяются к следующим задачам.</div>
          </section> : active === 'Расход ресурсов' ? <section className="usage-page">
            <div className="section-heading"><div><div className="eyebrow">ЛИМИТЫ И АКТИВНОСТЬ</div><h2>Расход ресурсов</h2></div><BarChart3 size={22}/></div>
            <div className="usage-period">{[['today','Сегодня'],['week','7 дней'],['month','30 дней']].map(([key,label]) => <button key={key} className={usagePeriod === key ? 'selected' : ''} onClick={() => setUsagePeriod(key)}>{label}</button>)}</div>
            <div className="usage-metrics"><article><span>Запросы AI Studio</span><strong>{trackedRequests}</strong><small>По локальной истории приложения</small></article><article><span>Neurons</span><strong>{trackedNeurons || 'Нет данных'}</strong><small>Точное потребление смотрите в Cloudflare</small></article><article><span>Запуски задач</span><strong>{visibleUsage.length}</strong><small>На этом устройстве</small></article></div>
            <div className="settings-card"><div className="settings-title"><div><strong>Лимит Cloudflare Workers AI</strong><span>Qwen и Gemma используют общий дневной пул</span></div></div><p className="settings-note">AI Studio пока не получает достоверное число оставшихся Neurons из Worker API. Не показываем оценку как фактический остаток.</p><a className="external-dashboard-link" href="https://dash.cloudflare.com/?to=/:account/workers/ai" target="_blank" rel="noreferrer">Открыть статистику Cloudflare ↗</a></div>
            <div className="settings-card"><div className="settings-title"><div><strong>OpenRouter · Meta Muse Ember 1.1</strong><span>Бесплатный уровень модели</span></div></div><p className="settings-note">Бесплатная квота OpenRouter зависит от действующих правил аккаунта. Здесь учитываются только вызовы, которые AI Studio сможет подтвердить; остаток аккаунта не предполагается.</p><a className="external-dashboard-link" href="https://openrouter.ai/activity" target="_blank" rel="noreferrer">Открыть активность OpenRouter ↗</a></div>
            <div className="settings-card"><strong>История задач</strong>{visibleUsage.length ? <div className="usage-history">{visibleUsage.map(item => <div key={item.id}><span>{new Date(item.at).toLocaleString('ru-RU')}</span><strong>{item.task}</strong><small>{item.agents?.join(' · ') || 'Состав команды не записан'} · {item.intensity}%</small></div>)}</div> : <p className="settings-note">За выбранный период задач пока нет.</p>}</div>
          </section> : <>
          <section className="welcome-row">
            <div><div className="eyebrow"><Sparkles size={14} /> ВАША AI-КОМАНДА</div><h1>{active === 'Обзор' ? 'Всё начинается с идеи.' : title}</h1><p>Ставьте задачу — команда ИИ поможет превратить её в готовый продукт.</p></div>
            <div className="system-status"><span className="status-pulse" /> Система готова к работе</div>
          </section>

          <section className="task-panel">
            <div className="task-panel-heading"><div className="task-icon"><Command size={18} /></div><div><h2>Новая задача</h2><p>Опишите, что нужно создать или улучшить</p></div></div>
            <form onSubmit={event => submitTask(event, 'team')}>
              <label className="task-project-select">Проект <select value={selectedProjectId} onChange={event => setSelectedProjectId(event.target.value)}><option value="">Без проекта</option>{projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
              <textarea value={task} onChange={e => setTask(e.target.value)} placeholder="Например: создай Telegram-бота для записи клиентов, продумай архитектуру, напиши код и проверь его..." rows={3} />
              {task.trim().length > 6000 && <p className="task-error" role="alert">Сократите текст до 6000 символов. Сейчас {task.trim().length}.</p>}
              <div className="composer-footer"><div className="composer-hint"><Sparkles size={14} /> Интенсивность {teamSettings.intensity}% · активные агенты по настройкам</div><button className="primary-button" type="submit" disabled={!task.trim() || task.trim().length > 6000 || isSubmitting}>{isSubmitting ? 'Команда работает…' : 'Запустить команду'} <Send size={15} /></button></div>
            </form>
            {isSubmitting && <div className="task-progress" role="status" aria-live="polite"><span className="working-pulse"/><div><strong>Команда работает над задачей</strong><span>{reviewStatus || 'Агенты анализируют запрос и готовят результат…'}</span></div></div>}
            {taskError && <div className="task-error" role="alert">{taskError}</div>}
            {agentExecutionDetails.length > 0 && <section className="review-failure-panel agent-execution-panel" aria-live="polite">
              <div className="review-failure-heading"><ShieldCheck size={17}/><strong>Диагностика выполнения агентов</strong></div>
              {agentExecutionDetails.map((entry, index) => <div className="review-failure-section" key={entry.agent + '-' + index}>
                <strong>{({ qwen: 'Qwen · разработчик', north: 'Muse Ember · ревьюер' }[entry.agent] || entry.agent)} · {entry.status === 'success' ? 'ответ получен' : 'ошибка выполнения'}</strong>
                {entry.model && <p>Модель: {entry.model}</p>}
                {entry.transport && <p>Транспорт: {entry.transport}</p>}
                {entry.providerStatus === "success" && <p>Вызов провайдера: успешно</p>}
                {Number.isInteger(entry.upstreamStatus) && <p>HTTP-код провайдера: {entry.upstreamStatus}</p>}
                {entry.agent === "qwen" && entry.providerStatus === "success" && !Number.isInteger(entry.upstreamStatus) && <p>HTTP-код: не предоставляется Workers AI binding API</p>}
                {entry.error && <p>{entry.error}</p>}
                {entry.parsed?.summary && <p>{entry.parsed.summary}</p>}
                {Array.isArray(entry.filesReceived) && entry.filesReceived.length > 0 && <p>Получено файлов: {entry.filesReceivedCount ?? entry.filesReceived.length} · {entry.filesReceived.join(', ')}</p>}
                {entry.rawResponse && <details><summary>Показать исходный ответ модели</summary><pre>{entry.rawResponse}</pre></details>}
              </div>)}
            </section>}
            {reviewFailure && <section className="review-failure-panel" aria-live="polite">
              <div className="review-failure-heading"><ShieldCheck size={17}/><strong>Подробности проверки команды</strong></div>
              {reviewFailure.summary && <p className="review-failure-summary">{reviewFailure.summary}</p>}
              {reviewFailure.issues.length > 0 ? <div className="review-failure-section"><strong>Замечания ревьюеров</strong><ul>{reviewFailure.issues.map((issue, index) => <li key={index}>{typeof issue === 'string' ? issue : (issue.message || issue.description || JSON.stringify(issue))}</li>)}</ul></div> : <p className="review-failure-muted">Сервер не передал список отдельных замечаний.</p>}
              {reviewFailure.northReview && <div className="review-failure-section"><strong>Muse Ember · независимая проверка</strong><p>{reviewFailure.northReview.summary || (reviewFailure.northReview.approved ? 'Одобрено' : 'Не одобрено')}</p>{Array.isArray(reviewFailure.northReview.issues) && reviewFailure.northReview.issues.length > 0 && <ul>{reviewFailure.northReview.issues.map((issue, index) => <li key={index}>{typeof issue === 'string' ? issue : (issue.message || issue.description || JSON.stringify(issue))}</li>)}</ul>}</div>}
              <p className="review-failure-footnote">Изменения не сохранены в GitHub. Исправления можно запускать после разбора замечаний.</p>
            </section>}
            {lastPlan && <div className="generated-plan">
              <div className="plan-header"><div><span className="eyebrow">ПЛАН · {lastPlan.model}</span><h3>{lastPlan.summary}</h3></div><div className="plan-model-stack"><span className="plan-model">{lastPlan.model}</span><span className={lastPlan.fallbackUsed ? 'model-route fallback' : 'model-route'}>{lastPlan.fallbackUsed ? 'Резервное переключение' : 'Основная модель'}</span></div></div>
              <div className={lastPlan.fallbackUsed ? 'model-info fallback' : 'model-info'}>{lastPlan.fallbackUsed ? <>Основная модель <strong>{lastPlan.primaryModel}</strong> была недоступна. Ответ получен от резервной модели <strong>{lastPlan.model}</strong>.</> : <>Запрос выполнен основной моделью <strong>{lastPlan.model}</strong>. Резервная модель не потребовалась.</>}</div>
              <ol>{lastPlan.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
              {lastPlan.risks?.length > 0 && <div className="plan-notes"><strong>Риски для проверки</strong>{lastPlan.risks.map((risk, index) => <span key={index}>{risk}</span>)}</div>}
              {lastPlan.questions?.length > 0 && <div className="plan-notes"><strong>Нужно уточнить</strong>{lastPlan.questions.map((question, index) => <span key={index}>{question}</span>)}</div>}
              {executionResult?.branch && <div className="plan-notes">
                <strong>Результат работы команды</strong>
                {executionResult.model && <span>Планирование: <strong>{executionResult.model}</strong>{executionResult.fallbackUsed ? ' · резервная модель после сбоя основной' : ' · основная модель'}</span>}
                {executionResult.pullRequest?.url && <a href={executionResult.pullRequest.url} target="_blank" rel="noreferrer">Открыть Pull Request #{executionResult.pullRequest.number} →</a>}
                {executionResult.pullRequestError && <span className="review-error">Ветка создана, но PR не открылся: {executionResult.pullRequestError}</span>}
                {(executionResult.delegation || []).map((item, index) => <span key={item.agent + index}><strong>{item.agent === "qwen" ? "Qwen" : "Muse Ember"} — отдельное задание:</strong> {item.task} · файлы: {(item.files || []).join(", ") || "изменений нет"}</span>)}
                <span>Изменено файлов: {(executionResult.filesChanged || []).length}</span>
                {(executionResult.filesChanged || []).map(file => <span key={file.path}>{file.path}</span>)}
                <a href={'https://github.com/adadd89-sys/AI-Studio/tree/' + executionResult.branch} target="_blank" rel="noreferrer">Открыть ветку с изменениями в GitHub →</a>
                <a href={'https://github.com/adadd89-sys/AI-Studio/compare/main...' + executionResult.branch} target="_blank" rel="noreferrer">Посмотреть сравнение с main →</a>
              </div>}
              <div className="review-kit">
                <div className="review-kit-heading"><strong>Результаты работы команды</strong><span>{(executionResult?.agentsUsed || []).map(key => ({gemini:'Gemini',gemini38:'Gemini 3.8',gemini36:'Gemini 3.6',geminiLite:'Gemini Lite',gemini31Lite:'Gemini 3.1 Lite',qwen:'Qwen',gemma:'Gemma',north:'Muse Ember'}[key] || key)).join(' · ') || 'Нет данных об агентах'}</span></div>
                <p>{reviewStatus || "Gemini распределяет отдельные задания между разработчиками; независимые модели проверяют изменения."}</p>
                {executionResult && <p className="settings-note">Независимое ревью: {(executionResult.reviewers || []).map(key => ({gemini38:'Gemini 3.8',gemini36:'Gemini 3.6',geminiLite:'Gemini Lite',gemini31Lite:'Gemini 3.1 Lite',gemma:'Gemma',north:'Muse Ember'}[key] || key)).join(' · ') || 'не запускалось на выбранной интенсивности'}.</p>}
                <div className="agent-reviews">
                  <div className="agent-review"><strong>Gemma 4 · Cloudflare Workers AI</strong>{gemmaReview ? (gemmaReview.ok ? <p>{gemmaReview.review}</p> : <p className="review-error">{gemmaReview.error}</p>) : executionResult && !executionResult.agentsUsed?.includes('gemma') ? <span>Не запускалась: проверка не требовалась при выбранной интенсивности или не было изменений.</span> : <span>Ожидает проверки…</span>}</div>
                  <div className="agent-review"><strong>{teamSettings.agents.qwen ? "Qwen 3.8 · Cloudflare Workers AI" : "Meta Muse Ember 1.1 · OpenRouter"}</strong>{qwenReview ? (qwenReview.ok ? <p>{qwenReview.review}</p> : <p className="review-error">{qwenReview.error}</p>) : <span>Ожидает проверки…</span>}</div>
                  {executionResult?.northReview && <div className="agent-review"><strong>Meta Muse Ember 1.1 · независимое ревью</strong><p>{executionResult.northReview.summary || (executionResult.northReview.approved ? "Одобрено" : "Есть замечания")}</p></div>}
                </div>
              </div>
            </div>}
          </section>

          <section className="section-block">
            <div className="section-heading"><div><div className="eyebrow">ВАШИ СПЕЦИАЛИСТЫ</div><h2>Команда ИИ</h2></div><button className="subtle-button" onClick={() => setActive('Команда ИИ')}>Вся команда <ChevronRight size={15} /></button></div>
            <div className="agent-grid">
              {agents.map(agent => {
                const configured = agent.key.startsWith('gemini') ? Boolean(geminiHealth?.modelConfigured) : agent.key === 'north' ? Boolean(geminiHealth?.openrouterConfigured) : Boolean(geminiHealth?.qwenConfigured);
                const usedAgents = executionResult?.agentsUsed || [];
                const agentWasUsed = agent.key === 'qwen' ? usedAgents.includes('qwen') : usedAgents.includes(agent.key);
                const result = agent.key === 'gemini' ? geminiCallStatus : agent.key === 'gemma' ? gemmaReview?.ok : agent.key === 'qwen' ? qwenReview?.ok : usedAgents.includes('north');
                const agentDiagnostic = agentExecutionDetails.find(entry => entry.agent === agent.key);
                const failed = agent.key === 'gemini' ? geminiCallStatus === false : (agent.key === 'gemma' ? gemmaReview?.ok === false : agent.key === 'qwen' ? qwenReview?.ok === false : agentDiagnostic?.status === 'failed');
                const status = !teamSettings.agents[agent.key] ? 'Отключён' : agentDiagnostic?.status === 'failed' && agent.key === 'north' ? 'Ошибка ревью' : executionResult && !agentWasUsed ? 'Не участвовал в этой задаче' : result === true ? 'Вызов подтверждён' : failed ? 'Ошибка вызова' : configured ? 'Подключение настроено · ждёт запуска' : geminiHealth === null ? 'Проверяем подключение…' : agent.key === 'north' ? 'Требуется OPENROUTER_API_KEY' : 'Не настроено';
                return <article className="agent-card" key={agent.key}>
                  <div className="agent-card-top"><img className="agent-logo agent-logo-card" src={agent.logo} alt={agent.name + ' logo'} loading="lazy"/><span className={'agent-status ' + (result === true ? 'is-working' : failed ? 'is-error' : 'is-configured')}><span /> {status}</span></div>
                  <h3>{agent.name}</h3><div className="agent-role">{agent.role}</div><p>{agent.detail}</p>
                </article>;
              })}
            </div>
          </section>

          <footer className="page-footer"><span>AI STUDIO <span className="footer-dot">·</span> Версия 0.1.0</span><span><Zap size={13} /> Создаём с помощью ИИ</span></footer>
          </>}
        </div>
      </main>
    </div>
  );
}

export default App;