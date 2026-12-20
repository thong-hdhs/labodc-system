import React, { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import './talent-pages.css';

interface PublicProject {
  id: string;
  code: string;
  companyName: string;
  title: string;
  summary: string;
  description?: string;
  deliverables?: string;
  requiredSkills: string[];
  minTeamSize: number;
  maxTeamSize: number;
  durationWeeks: number;
  status: string;
  registrationOpenAt?: string | null;
  registrationCloseAt?: string | null;
}

interface Application {
  id: string;
  status: string;
}

interface DiscoveryResponse {
  items: PublicProject[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export const TalentProjectsPage: React.FC = () => {
  const { accessToken } = useAuth();
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<PublicProject | null>(null);
  const [keyword, setKeyword] = useState('');
  const [skill, setSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submittingProjectId, setSubmittingProjectId] = useState<string | null>(null);
  const [applyingProjectId, setApplyingProjectId] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  const loadProjects = useCallback(async (
    filters?: { keyword?: string; skill?: string },
    requestedPage = 1,
  ) => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const params = new URLSearchParams();
      if (filters?.keyword?.trim()) params.set('keyword', filters.keyword.trim());
      if (filters?.skill?.trim()) params.set('skill', filters.skill.trim());
      params.set('page', String(requestedPage));
      params.set('pageSize', '20');
      const query = params.toString();
      const response = await fetch(
        `${API_BASE}/talent/discovery/projects?${query}`,
      );
      if (!response.ok) throw new Error(await readError(response));
      const result = (await response.json()) as DiscoveryResponse;
      setProjects(result.items);
      setPage(result.pagination.page);
      setTotalPages(result.pagination.totalPages);
      setTotalItems(result.pagination.totalItems);
      setSelectedProject(null);
    } catch (loadError) {
      setError('Không thể tải danh sách dự án lúc này. Vui lòng kiểm tra kết nối dịch vụ hoặc thử lại.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadProjects({ keyword, skill }, 1);
  };

  const viewDetails = async (projectId: string) => {
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        `${API_BASE}/talent/discovery/projects/${encodeURIComponent(projectId)}`,
      );
      if (!response.ok) throw new Error(await readError(response));
      setSelectedProject((await response.json()) as PublicProject);
    } catch (detailError) {
      setError(detailError instanceof Error ? detailError.message : 'Không thể tải chi tiết dự án.');
    }
  };

  const apply = async (projectId: string) => {
    if (!accessToken) {
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      return;
    }
    setSubmittingProjectId(projectId);
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId)}/applications`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            coverLetter: coverLetter.trim() || undefined,
          }),
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      const application = (await response.json()) as Application;
      setNotice(`Đã gửi đơn ứng tuyển thành công. Trạng thái hiện tại: ${application.status}.`);
      setApplyingProjectId(null);
      setCoverLetter('');
    } catch (applyError) {
      setError(applyError instanceof Error ? applyError.message : 'Không thể gửi đơn ứng tuyển.');
    } finally {
      setSubmittingProjectId(null);
    }
  };

  return (
    <main className="talent-page">
      <header className="page-header">
        <h1>Dự án đang tuyển Talent</h1>
      </header>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <form className="project-filter" onSubmit={search}>
        <label className="form-field">
          Từ khóa
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        </label>
        <label className="form-field">
          Kỹ năng
          <input value={skill} onChange={(event) => setSkill(event.target.value)} />
        </label>
        <button type="submit" disabled={loading}>Tìm dự án</button>
      </form>

      {loading ? (
        <p role="status">Đang tải dự án...</p>
      ) : projects.length === 0 ? (
        <div className="empty-state" role="status">
          <span className="empty-state-icon" aria-hidden="true">◎</span>
          <h2>Chưa có dự án phù hợp</h2>
          <p>Hiện chưa có dự án công khai đang nhận đơn phù hợp với bộ lọc của bạn.</p>
          <button
            type="button"
            onClick={() => {
              setKeyword('');
              setSkill('');
              void loadProjects({}, 1);
            }}
          >
            Xem tất cả dự án
          </button>
        </div>
      ) : (
        <>
          <p role="status">Tìm thấy {totalItems} dự án phù hợp.</p>
          <ul>
            {projects.map((project) => (
              <li key={project.id}>
                <h2>{project.title}</h2>
                <p>{project.companyName} · {project.code}</p>
                <p>{project.summary}</p>
                <p>Kỹ năng: {project.requiredSkills.join(', ') || 'Chưa nêu'}</p>
                <div className="action-bar" style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void viewDetails(project.id)}
                  >
                    Xem chi tiết
                  </button>
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={submittingProjectId === project.id}
                    onClick={() => {
                      setApplyingProjectId((prev) =>
                        prev === project.id ? null : project.id,
                      );
                      setCoverLetter('');
                    }}
                  >
                    {applyingProjectId === project.id ? 'Đóng khung ứng tuyển' : 'Ứng tuyển'}
                  </button>
                </div>
                {applyingProjectId === project.id && (
                  <form
                    className="form-grid"
                    style={{ marginTop: 12, padding: 14, borderRadius: 12, background: '#fbfaf6', border: '1px solid var(--line)' }}
                    onSubmit={(event) => {
                      event.preventDefault();
                      void apply(project.id);
                    }}
                  >
                    <label className="form-field form-field-full">
                      Thư giới thiệu &amp; Link GitHub / Portfolio gửi Mentor
                      <textarea
                        rows={3}
                        maxLength={2000}
                        placeholder="Giới thiệu ngắn gọn kinh nghiệm, kỹ năng phù hợp với dự án và link GitHub/CV của bạn..."
                        value={coverLetter}
                        onChange={(event) => setCoverLetter(event.target.value)}
                      />
                    </label>
                    <div className="form-field-full action-bar" style={{ marginTop: 0 }}>
                      <button
                        type="submit"
                        className="button button-primary"
                        disabled={submittingProjectId === project.id}
                      >
                        {submittingProjectId === project.id ? 'Đang gửi đơn...' : 'Xác nhận gửi đơn ứng tuyển'}
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => {
                          setApplyingProjectId(null);
                          setCoverLetter('');
                        }}
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <nav className="pagination-bar" aria-label="Phân trang dự án">
            <span>
              Trang {page} / {totalPages} ({totalItems} dự án)
            </span>
            <div className="btn-group">
              <button
                type="button"
                className="button button-outline button-sm"
                onClick={() => void loadProjects({ keyword, skill }, page - 1)}
                disabled={loading || page <= 1}
              >
                Trang trước
              </button>
              <button
                type="button"
                className="button button-outline button-sm"
                onClick={() => void loadProjects({ keyword, skill }, page + 1)}
                disabled={loading || page >= totalPages}
              >
                Trang sau
              </button>
            </div>
          </nav>
        </>
      )}

      {selectedProject && (
        <div
          className="app-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          onClick={() => setSelectedProject(null)}
        >
          <div className="app-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
              <div>
                <span className="mono-code" style={{ fontSize: 12.5 }}>{selectedProject.code}</span>
                <h2 id="project-detail-title" style={{ margin: '4px 0 0', fontSize: 20 }}>
                  {selectedProject.title}
                </h2>
                <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 13.5 }}>
                  Doanh nghiệp: <strong>{selectedProject.companyName}</strong>
                </p>
              </div>
              <button
                type="button"
                className="button button-outline button-sm"
                aria-label="Đóng chi tiết dự án"
                onClick={() => setSelectedProject(null)}
              >
                Đóng
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10, fontSize: 14, lineHeight: 1.6 }}>
              <p style={{ margin: 0 }}><strong>Tóm tắt:</strong> {selectedProject.summary}</p>
              {selectedProject.description && (
                <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  <strong>Mô tả chi tiết:</strong> {selectedProject.description}
                </p>
              )}
              {selectedProject.deliverables && (
                <p style={{ margin: 0 }}>
                  <strong>Đầu ra dự kiến:</strong> {selectedProject.deliverables}
                </p>
              )}
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', padding: '10px 12px', borderRadius: 10, background: '#fbfaf6', border: '1px solid var(--line)' }}>
                <span><strong>Quy mô nhóm:</strong> {selectedProject.minTeamSize}–{selectedProject.maxTeamSize} sinh viên</span>
                <span><strong>Thời lượng:</strong> {selectedProject.durationWeeks} tuần</span>
              </div>
              {selectedProject.requiredSkills.length > 0 && (
                <div className="skill-chips">
                  {selectedProject.requiredSkills.map((skill) => (
                    <span key={skill} className="skill-chip">{skill}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="action-bar" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  const id = selectedProject.id;
                  setSelectedProject(null);
                  setApplyingProjectId(id);
                  setCoverLetter('');
                }}
              >
                Ứng tuyển dự án này
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setSelectedProject(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

async function readError(response: Response): Promise<string> {
  const body = await response.json().catch(() => ({} as { message?: string }));
  return body.message || `Yêu cầu thất bại (${response.status}).`;
}
