#!/usr/bin/env node
/**
 * LabOdc Large Realistic Production-Demo Data Seeder
 * Nạp lượng dữ liệu thật quy mô lớn (46 tài khoản, 10 doanh nghiệp, 8 mentor,
 * 25 sinh viên UTH, 16 dự án đủ 5 trạng thái vòng đời, 40+ tasks, 40+ ứng tuyển,
 * 12+ PayOS/Escrow milestones, phân bổ 70/20/10, payout ngân hàng, closure dossiers)
 * hoàn toàn qua Live API (PostgreSQL + TypeORM).
 *
 * Chạy:
 *   node scripts/seed-production-demo.mjs
 */

const API_BASE = (process.env.API_BASE || 'http://localhost:3001/api/v1').replace(/\/$/, '');
const DEFAULT_PASS = process.env.DEFAULT_PASSWORD || 'ChangeMe_LabOdc@2026!';

async function api(method, path, { token, body, expectedStatus } = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  const ok = expectedStatus ? res.status === expectedStatus : res.ok;
  if (!ok) {
    throw new Error(
      `[API FAIL] ${method} ${path} -> HTTP ${res.status}: ${JSON.stringify(json)}`,
    );
  }
  return json;
}

async function login(email, password = DEFAULT_PASS) {
  const res = await api('POST', '/auth/login', { body: { email, password } });
  return { token: res.accessToken, user: res.user };
}

async function registerOrLogin({ email, password = DEFAULT_PASS, fullName, role }) {
  try {
    const res = await api('POST', '/auth/register', {
      body: { email, password, fullName, role },
    });
    return { token: res.accessToken, user: res.user };
  } catch {
    return login(email, password);
  }
}

async function main() {
  const startedAt = Date.now();
  console.log(`\n=== LabOdc LARGE Realistic Data Seeder -> ${API_BASE} ===\n`);

  const health = await api('GET', '/health');
  console.log('✓ API Health:', health.status || JSON.stringify(health));

  // 1. Tài khoản mặc định
  const sysadmin = await login('sysadmin@labodc.uth.edu.vn');
  const labadmin = await login('labadmin@labodc.uth.edu.vn');
  const ent1 = await login('enterprise@company.vn');
  const ent2 = await login('enterprise2@company.vn');
  const mentor1 = await login('mentor@labodc.uth.edu.vn');
  const leader1 = await login('leader@student.uth.edu.vn');
  const talent1 = await login('talent@student.uth.edu.vn');

  // 2. Đăng ký thêm 8 Doanh nghiệp (tổng 10 DN: 8 VERIFIED + 2 PENDING)
  const extraEnterprisesSpec = [
    {
      email: 'partner.fintech@benthanhcorp.vn',
      fullName: 'Công ty CP Công nghệ Tài chính Bến Thành',
      companyName: 'Công ty CP Công nghệ Tài chính Bến Thành (BenThanh FinTech)',
      taxCode: '0318901234',
      industry: 'FinTech & Kế toán Doanh nghiệp',
      address: '68 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM',
      website: 'https://benthanhfintech.vn',
      description: 'Giải pháp đối soát hóa đơn điện tử, quản trị dòng tiền và cổng thanh toán cho SME.',
      representativeName: 'Trần Thảo Vy',
      contactPhone: '0912345678',
      verify: true,
    },
    {
      email: 'partner.medtech@saigoncare.vn',
      fullName: 'Công ty TNHH Y tế Số Sài Gòn Care',
      companyName: 'Công ty TNHH Y tế Số Sài Gòn Care (SaigonCare HealthTech)',
      taxCode: '0317711223',
      industry: 'HealthTech & Hồ sơ Y tế Điện tử',
      address: '215 Điện Biên Phủ, Quận 3, TP.HCM',
      website: 'https://saigoncare.vn',
      description: 'Xây dựng hệ thống đặt lịch khám, quản lý bệnh án điện tử và nhà thuốc liên thông.',
      representativeName: 'BS. Nguyễn Minh Tâm',
      contactPhone: '0903456789',
      verify: true,
    },
    {
      email: 'partner.logistics@catlaismart.vn',
      fullName: 'Công ty CP Kho vận Thông minh Cát Lái',
      companyName: 'Công ty CP Kho vận Thông minh Cát Lái (CatLai SmartWMS)',
      taxCode: '0315544332',
      industry: 'Logistics & Quản lý Kho bãi (WMS)',
      address: 'Nguyễn Thị Định, Phường Cát Lái, TP. Thủ Đức, TP.HCM',
      website: 'https://catlaismart.vn',
      description: 'Tự động hóa kho ngoại quan, định tuyến xe nâng và truy xuất mã vạch container.',
      representativeName: 'Lê Hoàng Phúc',
      contactPhone: '0907654321',
      verify: true,
    },
    {
      email: 'partner.edtech@vietlearn.vn',
      fullName: 'Công ty CP Giáo dục Công nghệ VietLearn',
      companyName: 'Công ty CP Giáo dục Công nghệ VietLearn (VietLearn EdTech)',
      taxCode: '0316622889',
      industry: 'EdTech & Đào tạo Trực tuyến',
      address: 'Tầng 8, Tòa nhà E.Town Central, Quận 4, TP.HCM',
      website: 'https://vietlearn.vn',
      description: 'Nền tảng LMS chấm bài tự động, ngân hàng đề thi thích ứng và chứng chỉ số.',
      representativeName: 'Phạm Quỳnh Như',
      contactPhone: '0918877665',
      verify: true,
    },
    {
      email: 'partner.energy@solarmekong.vn',
      fullName: 'Công ty CP Năng lượng Mặt trời Mekong',
      companyName: 'Công ty CP Năng lượng Mặt trời Mekong (SolarMekong IoT)',
      taxCode: '0314499001',
      industry: 'Năng lượng Tái tạo & SCADA IoT',
      address: '123 Cộng Hòa, Quận Tân Bình, TP.HCM',
      website: 'https://solarmekong.vn',
      description: 'Giám sát sản lượng điện mặt trời áp mái, cảnh báo lỗi inverter và bảo trì dự báo.',
      representativeName: 'Đặng Quốc Bảo',
      contactPhone: '0989112233',
      verify: true,
    },
    {
      email: 'partner.retail@omniplus.vn',
      fullName: 'Công ty TNHH Bán lẻ Đa kênh OmniPlus',
      companyName: 'Công ty TNHH Bán lẻ Đa kênh OmniPlus (OmniPlus Commerce)',
      taxCode: '0318123998',
      industry: 'Thương mại Điện tử & Omnichannel POS',
      address: '456 Phan Xích Long, Quận Phú Nhuận, TP.HCM',
      website: 'https://omniplus.vn',
      description: 'Đồng bộ tồn kho đa sàn TMĐT, hệ thống khách hàng thân thiết và POS chuỗi cửa hàng.',
      representativeName: 'Võ Thị Thu Trang',
      contactPhone: '0932112244',
      verify: true,
    },
    {
      email: 'partner.pending@greenagri.vn',
      fullName: 'Công ty TNHH AI Nông nghiệp Xanh',
      companyName: 'Công ty TNHH AI Nông nghiệp Xanh (GreenAgri AI)',
      taxCode: '0319998877',
      industry: 'AgriTech & Trí tuệ Nhân tạo',
      address: 'Khu Công nghệ Cao, TP. Thủ Đức, TP.HCM',
      website: 'https://greenagri.vn',
      description: 'Ứng dụng thị giác máy tính và cảm biến IoT giám sát nông trại thông minh.',
      representativeName: 'Phạm Hoàng Sơn',
      contactPhone: '0938765432',
      verify: false,
    },
    {
      email: 'partner.pending2@urbansky.vn',
      fullName: 'Công ty TNHH Drone Kiểm định Hạ tầng UrbanSky',
      companyName: 'Công ty TNHH Drone Kiểm định Hạ tầng UrbanSky',
      taxCode: '0319887766',
      industry: 'UAV & Kiểm định Cầu đường',
      address: 'Khu Đô thị Sala, TP. Thủ Đức, TP.HCM',
      website: 'https://urbansky.vn',
      description: 'Phân tích ảnh chụp UAV phát hiện vết nứt cầu đường và công trình giao thông.',
      representativeName: 'Ngô Tấn Tài',
      contactPhone: '0944556677',
      verify: false,
    },
  ];

  // Tạo profile cho ent1 & ent2
  const e1Profile = await api('POST', '/enterprises/profile', {
    token: ent1.token,
    body: {
      companyName: 'Công ty CP Công nghệ Cảng & Logistics Sài Gòn (SGP Tech)',
      taxCode: '0314567891',
      industry: 'Cảng biển Thông minh & Logistics',
      address: '02 Võ Oanh, Phường 25, Quận Bình Thạnh, TP.HCM',
      website: 'https://sgptech.vn',
      description: 'Đối tác chiến lược của ĐH GTVT TP.HCM (UTH) trong chuyển đổi số khai thác cảng container và vận tải đa phương thức.',
      representativeName: 'Nguyễn Thành Đạt',
      contactEmail: 'enterprise@company.vn',
      contactPhone: '0908123456',
    },
  });
  await api('PATCH', `/enterprises/${e1Profile.id}/verify`, {
    token: labadmin.token,
    body: { status: 'VERIFIED', note: 'Đã đối chiếu ĐKKD và mã số thuế hợp lệ trên Cổng thông tin quốc gia.' },
  });

  const e2Profile = await api('POST', '/enterprises/profile', {
    token: ent2.token,
    body: {
      companyName: 'Công ty TNHH Giải pháp Giao thông Thông minh Việt Nam (VietITS)',
      taxCode: '0316789012',
      industry: 'Giao thông Thông minh (ITS) & IoT',
      address: 'Tầng 12, Tòa nhà Viettel Complex, Quận 10, TP.HCM',
      website: 'https://vietits.vn',
      description: 'Chuyên phát triển hệ thống giám sát hành trình GPS, xe buýt điện thông minh và điều hành giao thông đô thị.',
      representativeName: 'Lê Minh Khôi',
      contactEmail: 'enterprise2@company.vn',
      contactPhone: '0909234567',
    },
  });
  await api('PATCH', `/enterprises/${e2Profile.id}/verify`, {
    token: labadmin.token,
    body: { status: 'VERIFIED', note: 'Doanh nghiệp đối tác ký MOU năm học 2026-2027 với UTH.' },
  });

  const enterprises = [ent1, ent2];
  for (const spec of extraEnterprisesSpec) {
    const auth = await registerOrLogin({
      email: spec.email,
      fullName: spec.fullName,
      role: 'ENTERPRISE',
    });
    const prof = await api('POST', '/enterprises/profile', {
      token: auth.token,
      body: {
        companyName: spec.companyName,
        taxCode: spec.taxCode,
        industry: spec.industry,
        address: spec.address,
        website: spec.website,
        description: spec.description,
        representativeName: spec.representativeName,
        contactEmail: spec.email,
        contactPhone: spec.contactPhone,
      },
    });
    if (spec.verify) {
      await api('PATCH', `/enterprises/${prof.id}/verify`, {
        token: labadmin.token,
        body: { status: 'VERIFIED', note: `Đã xác thực hồ sơ pháp lý ${spec.companyName}.` },
      });
    }
    enterprises.push(auth);
  }
  console.log('✓ Đã tạo 10 Doanh nghiệp (8 VERIFIED, 2 PENDING chờ Lab Admin duyệt).');

  // 3. Đăng ký thêm 7 Mentor (tổng 8 Mentor UTH)
  const extraMentorsSpec = [
    { email: 'mentor.tran@labodc.uth.edu.vn', fullName: 'ThS. Trần Minh Hoàng' },
    { email: 'mentor.pham@labodc.uth.edu.vn', fullName: 'ThS. Phạm Thu Hà' },
    { email: 'mentor.le@labodc.uth.edu.vn', fullName: 'TS. Lê Quang Dũng' },
    { email: 'mentor.vo@labodc.uth.edu.vn', fullName: 'ThS. Võ Thành Nhân' },
    { email: 'mentor.hoang@labodc.uth.edu.vn', fullName: 'TS. Hoàng Thị Kim Chi' },
    { email: 'mentor.do@labodc.uth.edu.vn', fullName: 'ThS. Đỗ Anh Khoa' },
    { email: 'mentor.bui@labodc.uth.edu.vn', fullName: 'ThS. Bùi Xuân Trường' },
  ];
  const mentors = [mentor1];
  for (const m of extraMentorsSpec) {
    mentors.push(await registerOrLogin({ ...m, role: 'MENTOR' }));
  }
  console.log('✓ Đã khởi tạo 8 Giảng viên Mentor UTH.');

  // 4. Đăng ký thêm 23 Sinh viên (tổng 25 Sinh viên UTH: 5 Leader + 20 Talent)
  const extraStudentsSpec = [
    { email: 'sv.nguyenhuy@student.uth.edu.vn', fullName: 'Nguyễn Quốc Huy', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2022', skills: ['NestJS', 'PostgreSQL', 'Redis', 'PayOS'] },
    { email: 'sv.phamlinh@student.uth.edu.vn', fullName: 'Phạm Ngọc Linh', role: 'TALENT', major: 'Hệ thống Thông tin', cohort: 'K2023', skills: ['Python', 'SQL', 'React', 'Postman'] },
    { email: 'sv.vohoang@student.uth.edu.vn', fullName: 'Võ Hoàng Nam', role: 'TALENT', major: 'Mạng máy tính & ATTT', cohort: 'K2022', skills: ['Flutter', 'NestJS', 'MQTT', 'Docker'] },
    { email: 'sv.doanthao@student.uth.edu.vn', fullName: 'Đoàn Phương Thảo', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2023', skills: ['Flutter', 'React', 'TypeScript', 'PostgreSQL'] },
    { email: 'sv.danglong@student.uth.edu.vn', fullName: 'Đặng Thành Long', role: 'TALENT', major: 'Khoa học Máy tính', cohort: 'K2021', skills: ['NestJS', 'React', 'Kubernetes', 'PostgreSQL'] },
    { email: 'sv.trankhang@student.uth.edu.vn', fullName: 'Trần Gia Khang', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2022', skills: ['React', 'Next.js', 'TypeScript', 'TailwindCSS'] },
    { email: 'sv.huynhtruc@student.uth.edu.vn', fullName: 'Huỳnh Thanh Trúc', role: 'TALENT', major: 'Hệ thống Thông tin', cohort: 'K2022', skills: ['PostgreSQL', 'Node.js', 'Figma', 'QA Testing'] },
    { email: 'sv.lyminh@student.uth.edu.vn', fullName: 'Lý Quang Minh', role: 'TALENT', major: 'Trí tuệ Nhân tạo', cohort: 'K2022', skills: ['Python', 'PyTorch', 'FastAPI', 'Docker'] },
    { email: 'sv.ngotram@student.uth.edu.vn', fullName: 'Ngô Bảo Trâm', role: 'TALENT', major: 'Khoa học Dữ liệu', cohort: 'K2023', skills: ['Python', 'SQL', 'PowerBI', 'React'] },
    { email: 'sv.truongphat@student.uth.edu.vn', fullName: 'Trương Tấn Phát', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2022', skills: ['NestJS', 'TypeScript', 'Docker', 'PostgreSQL'] },
    { email: 'sv.buitien@student.uth.edu.vn', fullName: 'Bùi Mạnh Tiến', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2021', skills: ['Node.js', 'React', 'PostgreSQL', 'AWS'] },
    { email: 'sv.caonhi@student.uth.edu.vn', fullName: 'Cao Yến Nhi', role: 'TALENT', major: 'Hệ thống Thông tin', cohort: 'K2023', skills: ['React', 'TypeScript', 'Figma', 'Playwright'] },
    { email: 'sv.duongdat@student.uth.edu.vn', fullName: 'Dương Tiến Đạt', role: 'TALENT', major: 'Mạng máy tính & ATTT', cohort: 'K2022', skills: ['Docker', 'Linux', 'Nginx', 'NestJS'] },
    { email: 'sv.vuhai@student.uth.edu.vn', fullName: 'Vũ Ngọc Hải', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2023', skills: ['Flutter', 'Dart', 'Firebase', 'REST API'] },
    { email: 'sv.phanvy@student.uth.edu.vn', fullName: 'Phan Khánh Vy', role: 'TALENT', major: 'Khoa học Máy tính', cohort: 'K2022', skills: ['React', 'Redux', 'TypeScript', 'Jest'] },
    { email: 'sv.maihoang@student.uth.edu.vn', fullName: 'Mai Huy Hoàng', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2022', skills: ['NestJS', 'GraphQL', 'PostgreSQL', 'Redis'] },
    { email: 'sv.tothanh@student.uth.edu.vn', fullName: 'Tô Vĩnh Thành', role: 'TALENT', major: 'Trí tuệ Nhân tạo', cohort: 'K2023', skills: ['Python', 'OpenCV', 'FastAPI', 'Docker'] },
    { email: 'sv.dinhanh@student.uth.edu.vn', fullName: 'Đinh Lan Anh', role: 'TALENT', major: 'Hệ thống Thông tin', cohort: 'K2024', skills: ['SQL', 'TypeScript', 'React', 'Postman'] },
    { email: 'sv.luuduc@student.uth.edu.vn', fullName: 'Lưu Minh Đức', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2022', skills: ['Node.js', 'Express', 'PostgreSQL', 'Docker'] },
    { email: 'sv.chautam@student.uth.edu.vn', fullName: 'Châu Mỹ Tâm', role: 'TALENT', major: 'Khoa học Máy tính', cohort: 'K2023', skills: ['React', 'TailwindCSS', 'Figma', 'Git'] },
    { email: 'sv.hophuc@student.uth.edu.vn', fullName: 'Hồ Thiên Phúc', role: 'TALENT', major: 'Mạng máy tính & ATTT', cohort: 'K2022', skills: ['MQTT', 'IoT', 'NestJS', 'Linux'] },
    { email: 'sv.lamkiet@student.uth.edu.vn', fullName: 'Lâm Tuấn Kiệt', role: 'TALENT', major: 'Kỹ thuật Phần mềm', cohort: 'K2023', skills: ['Flutter', 'Node.js', 'PostgreSQL', 'Docker'] },
    { email: 'sv.taquynh@student.uth.edu.vn', fullName: 'Tạ Như Quỳnh', role: 'TALENT', major: 'Hệ thống Thông tin', cohort: 'K2024', skills: ['Python', 'SQL', 'React', 'Excel'] },
  ];

  // Profile cho leader1 & talent1
  await api('PUT', '/talent/me/profile', {
    token: leader1.token,
    body: {
      studentId: '2251120101',
      fullName: 'Trần Văn Tuấn',
      faculty: 'Viện Công nghệ Thông tin & Điện, Điện tử',
      major: 'Kỹ thuật Phần mềm',
      cohort: 'K2022',
      bio: 'Trưởng nhóm Fullstack giàu kinh nghiệm về NestJS, PostgreSQL, Docker và triển khai hệ thống phân tán.',
      skills: ['NestJS', 'TypeScript', 'PostgreSQL', 'React', 'Docker'],
      certifications: ['AWS Certified Cloud Practitioner', 'Giải Nhì Olympic Tin học UTH 2025'],
    },
  });
  await api('PUT', '/talent/me/profile', {
    token: talent1.token,
    body: {
      studentId: '2251120102',
      fullName: 'Lê Thị Minh Anh',
      faculty: 'Viện Công nghệ Thông tin & Điện, Điện tử',
      major: 'Khoa học Máy tính',
      cohort: 'K2022',
      bio: 'Chuyên phát triển giao diện React/TypeScript, thiết kế trải nghiệm người dùng và kiểm thử tự động E2E.',
      skills: ['React', 'TypeScript', 'TailwindCSS', 'Playwright', 'Figma'],
      certifications: ['Google UX Design Certificate'],
    },
  });

  const students = [leader1, talent1];
  for (let i = 0; i < extraStudentsSpec.length; i++) {
    const s = extraStudentsSpec[i];
    const auth = await registerOrLogin({
      email: s.email,
      fullName: s.fullName,
      role: s.role,
    });
    await api('PUT', '/talent/me/profile', {
      token: auth.token,
      body: {
        studentId: String(2251120103 + i),
        fullName: s.fullName,
        faculty: 'Viện Công nghệ Thông tin & Điện, Điện tử',
        major: s.major,
        cohort: s.cohort,
        bio: `Sinh viên ${s.cohort} chuyên ngành ${s.major} tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.`,
        skills: s.skills,
        certifications: i % 2 === 0 ? ['Chứng chỉ Tin học UTH', 'Agile Scrum Fundamentals'] : ['PostgreSQL & Docker Lab Certificate'],
      },
    });
    students.push(auth);
  }
  console.log('✓ Đã tạo & cập nhật đầy đủ hồ sơ cho 25 Sinh viên UTH (5 Leader, 20 Talent).');

  // Helper tạo 1 dự án COMPLETED đầy đủ vòng đời 100%
  async function createCompletedProject({
    enterprise,
    mentor,
    teamMembers, // [leader, m2, m3]
    title,
    summary,
    description,
    deliverables,
    skills,
    budgetAmount,
    milestoneAmounts,
    tagPrefix,
    tasks,
    satisfactionScore,
    feedbackSummary,
  }) {
    const proj = await api('POST', '/projects/proposals', {
      token: enterprise.token,
      body: {
        title,
        summary,
        description,
        deliverables,
        requiredSkills: skills,
        minTeamSize: 2,
        maxTeamSize: 5,
        durationWeeks: 10,
        budgetAmount,
        requiresInterview: false,
      },
    });
    await api('POST', `/projects/proposals/${proj.id}/submit`, { token: enterprise.token });
    await api('POST', `/lab-admin/proposals/${proj.id}/approve`, {
      token: labadmin.token,
      body: { reviewNote: `Phê duyệt dự án "${title}" — phạm vi và ngân sách rõ ràng.` },
    });
    await api('POST', `/lab-admin/projects/${proj.id}/publish`, {
      token: labadmin.token,
      body: { registrationCloseAt: '2027-06-30T23:59:59.000Z', note: 'Công bố mở tuyển chính thức.' },
    });
    const inv = await api('POST', `/lab-admin/projects/${proj.id}/mentor-invitations`, {
      token: labadmin.token,
      body: { mentorUserId: mentor.user.id },
    });
    await api('POST', `/mentor/me/invitations/${inv.invitation?.id || inv.id}/accept`, { token: mentor.token });

    const appIds = [];
    for (const member of teamMembers) {
      const app = await api('POST', `/projects/${proj.id}/applications`, {
        token: member.token,
        body: { coverLetter: `Em xin ứng tuyển tham gia dự án ${title} với thế mạnh chuyên môn phù hợp.` },
      });
      await api('POST', `/mentor/applications/${app.id}/start-review`, { token: mentor.token });
      await api('POST', `/mentor/applications/${app.id}/decision`, {
        token: mentor.token,
        body: { status: 'ACCEPTED', internalNote: 'Đáp ứng tốt yêu cầu kỹ thuật của dự án.' },
      });
      appIds.push(app.id);
    }

    const team = await api('POST', `/mentor/projects/${proj.id}/team`, {
      token: mentor.token,
      body: { applicationIds: appIds },
    });
    const leader = teamMembers[0];
    await api('POST', `/mentor/teams/${team.id}/leader`, {
      token: mentor.token,
      body: { userId: leader.user.id },
    });
    await api('POST', `/lab-admin/projects/${proj.id}/close-recruitment`, {
      token: labadmin.token,
      body: { note: `Đã chốt đủ ${teamMembers.length} thành viên chính thức.` },
    });
    await api('POST', `/lab-admin/projects/${proj.id}/start-progress`, {
      token: labadmin.token,
      body: { note: 'Bắt đầu triển khai thực tế.' },
    });

    // Tasks
    for (let i = 0; i < tasks.length; i++) {
      const assignee = teamMembers[i % teamMembers.length];
      const task = await api('POST', `/mentor/projects/${proj.id}/tasks`, {
        token: mentor.token,
        body: {
          title: tasks[i].title,
          description: tasks[i].description,
          dueAt: '2026-11-30T17:00:00.000Z',
          templateId: 'TASK-PLAN',
          templateVersion: '1.0.0-demo',
        },
      });
      await api('POST', `/mentor/tasks/${task.id}/assignment`, {
        token: mentor.token,
        body: { assignmentType: 'INDIVIDUAL', userId: assignee.user.id },
      });
      await api('POST', `/talent/tasks/${task.id}/start`, { token: assignee.token });
      await api('POST', `/talent/tasks/${task.id}/submissions`, {
        token: assignee.token,
        body: { content: tasks[i].submission, templateVersion: '1.0.0-demo' },
      });
      await api('POST', `/mentor/tasks/${task.id}/review`, {
        token: mentor.token,
        body: { decision: 'APPROVE', note: 'Đạt chuẩn chất lượng production, chấp thuận bàn giao.' },
      });
    }

    // Report + Evaluation + Contribution
    const rep = await api('POST', '/talent/me/reports', {
      token: leader.token,
      body: {
        projectId: proj.id,
        periodType: 'MONTH',
        periodStart: '2026-11-01',
        periodEnd: '2026-11-30',
        summary: `Hoàn tất 100% các hạng mục bàn giao của dự án ${title}.`,
        progress: 'Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.',
        blockers: 'Không còn vướng mắc tồn đọng.',
        nextSteps: 'Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.',
      },
    });
    await api('POST', `/reports/${rep.id}/submit`, { token: leader.token });
    await api('POST', `/reports/${rep.id}/start-review`, { token: mentor.token });
    await api('POST', `/reports/${rep.id}/approve`, {
      token: mentor.token,
      body: { reviewNote: 'Báo cáo đầy đủ minh chứng, đồng ý chốt nghiệm thu.' },
    });

    const evalSubject = teamMembers[1];
    const evaluation = await api('POST', `/mentor/projects/${proj.id}/evaluations`, {
      token: mentor.token,
      body: {
        subjectUserId: evalSubject.user.id,
        periodStart: '2026-11-01',
        periodEnd: '2026-11-30',
        criteria: [
          { criterion: 'Kỹ năng kỹ thuật & chất lượng mã nguồn', feedback: 'Tốt, tuân thủ kiến trúc và viết kiểm thử đầy đủ.' },
          { criterion: 'Phối hợp nhóm & đúng tiến độ', feedback: 'Chủ động trao đổi và hoàn thành đúng cam kết.' },
        ],
        overallFeedback: `Hoàn thành xuất sắc nhiệm vụ trong dự án ${title}.`,
      },
    });
    await api('POST', `/mentor/evaluations/${evaluation.id}/finalize`, { token: mentor.token });
    await api('POST', `/talent/evaluations/${evaluation.id}/acknowledge`, { token: evalSubject.token });
    await api('POST', `/talent/evaluations/${evaluation.id}/feedback`, {
      token: evalSubject.token,
      body: { feedback: 'Em cảm ơn thầy/cô đã hướng dẫn chi tiết suốt quá trình thực hiện dự án ạ!' },
    });

    await api('POST', `/mentor/projects/${proj.id}/contributions`, {
      token: mentor.token,
      body: {
        userId: leader.user.id,
        periodStart: '2026-11-01',
        periodEnd: '2026-11-30',
        description: `Điều phối nhóm, thiết kế kiến trúc và kiểm duyệt toàn bộ PR cho ${title}.`,
      },
    });

    // Milestones + PayOS + Split 70/20/10 + Team Distribution + Payout + Closure
    for (let mIdx = 0; mIdx < milestoneAmounts.length; mIdx++) {
      const amount = milestoneAmounts[mIdx];
      const isLast = mIdx === milestoneAmounts.length - 1;
      const ms = await api('POST', '/payments/milestones', {
        token: enterprise.token,
        body: {
          projectId: proj.id,
          title: `Cột mốc ${mIdx + 1} - ${isLast ? 'Nghiệm thu tổng thể & Bàn giao Production' : 'Bàn giao MVP & CSDL'}`,
          description: `Bàn giao sản phẩm đợt ${mIdx + 1} dự án ${title}.`,
          amount,
        },
      });
      if (mIdx === 0) {
        const order = await api('POST', '/payments/orders', {
          token: enterprise.token,
          body: {
            projectId: proj.id,
            milestoneName: `Ký quỹ Đợt 1 - ${tagPrefix}`,
            amount,
            description: `Ky quy dot 1 ${tagPrefix}`,
          },
        });
        await api('POST', `/payments/orders/${order.orderCode}/simulate-signed-webhook`, {
          token: enterprise.token,
          body: { status: 'PAID' },
        });
        await api('POST', `/payments/milestones/${ms.id}/sync-payos-webhook`, {
          token: enterprise.token,
          body: { orderCode: order.orderCode },
        });
      } else {
        await api('POST', `/payments/milestones/${ms.id}/confirm-escrow`, {
          token: labadmin.token,
          body: { paymentRef: `PAYOS-${tagPrefix}-M${mIdx + 1}`, note: `Xác nhận ký quỹ đợt ${mIdx + 1}.` },
        });
      }
      await api('POST', `/payments/milestones/${ms.id}/submit-deliverable`, {
        token: leader.token,
        body: {
          deliverableUrl: `https://github.com/uth-labodc/${tagPrefix.toLowerCase()}/releases/tag/v${mIdx + 1}.0.0`,
          deliverableNote: `Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt ${mIdx + 1}.`,
        },
      });
      await api('POST', `/payments/milestones/${ms.id}/accept-and-split`, {
        token: enterprise.token,
        body: {
          reviewNote: `Nghiệm thu đạt yêu cầu đợt ${mIdx + 1}, đồng ý giải ngân 70/20/10.`,
          markProjectCompleted: isLast,
        },
      });
      const shares = [40, 30, 30];
      await api('POST', `/payments/milestones/${ms.id}/distribute-team-pool`, {
        token: mentor.token,
        body: {
          note: `Phân bổ quỹ 70% cột mốc ${mIdx + 1}.`,
          members: teamMembers.map((m, idx) => ({
            memberUserId: m.user.id,
            memberName: m.user.fullName,
            memberRole: idx === 0 ? 'TALENT_LEADER' : 'TALENT',
            contributionPercentage: shares[idx],
          })),
        },
      });
      await api('POST', `/payments/milestones/${ms.id}/execute-payouts`, {
        token: labadmin.token,
        body: {
          bankTransferRefPrefix: `UTH-VCB-${tagPrefix}-M${mIdx + 1}`,
          note: `Hoàn tất chuyển khoản đợt ${mIdx + 1} cho Team, Mentor và Quỹ Lab.`,
        },
      });
    }

    await api('POST', `/payments/projects/${proj.id}/closure-dossier`, {
      token: enterprise.token,
      body: {
        satisfactionScore,
        wouldSponsorAgain: true,
        feedbackSummary,
        finalDeliverableArchiveUrl: `https://github.com/uth-labodc/${tagPrefix.toLowerCase()}/archive/refs/tags/v2.0.0.zip`,
      },
    });
    return proj;
  }

  // ============================================================================
  // 4 DỰ ÁN COMPLETED (Đầy đủ 100% quy trình, Tổng ngân sách 216.000.000 VNĐ)
  // ============================================================================
  await createCompletedProject({
    enterprise: enterprises[0], // SGP Tech
    mentor: mentors[0],
    teamMembers: [students[0], students[1], students[2]], // leader1, talent1, svHuy
    title: 'Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH)',
    summary: 'Số hóa quy trình đặt lịch xe đầu kéo vào cảng, theo dõi bãi container và đối soát lệnh eDO.',
    description: 'Xây dựng Backend NestJS + PostgreSQL, Web Dashboard cho điều độ viên cảng và tích hợp thanh toán PayOS.',
    deliverables: 'Mã nguồn Backend/Frontend, Docker Compose, tài liệu Swagger và bộ test E2E.',
    skills: ['NestJS', 'React', 'PostgreSQL', 'Docker'],
    budgetAmount: 60000000,
    milestoneAmounts: [30000000, 30000000],
    tagPrefix: 'SMARTPORT',
    tasks: [
      { title: 'Thiết kế CSDL Container Yard & API Đặt lịch eDO', description: 'Hoàn thiện 12 bảng CSDL và CRUD lịch xe đầu kéo.', submission: 'PR #101: Hoàn tất schema PostgreSQL & 100% test API eDO.' },
      { title: 'Xây dựng Dashboard Điều độ Cổng Cảng (React)', description: 'Giao diện theo dõi hàng chờ xe container theo khung giờ.', submission: 'Hoàn thành Dashboard realtime responsive desktop & tablet.' },
      { title: 'Tích hợp PayOS Webhook HMAC & Biên lai điện tử', description: 'Tích hợp QR PayOS và kiểm tra chữ ký bảo mật idempotent.', submission: 'Kiểm thử thành công webhook HMAC trên Sandbox.' },
    ],
    satisfactionScore: 5,
    feedbackSummary: 'Nhóm sinh viên UTH và Mentor làm việc rất chuyên nghiệp, sản phẩm vượt kỳ vọng của SGP Tech.',
  });

  await createCompletedProject({
    enterprise: enterprises[3], // SaigonCare HealthTech
    mentor: mentors[3],
    teamMembers: [students[6], students[7], students[8]], // Đặng Thành Long, Trần Gia Khang, Huỳnh Thanh Trúc
    title: 'Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare',
    summary: 'Cho phép bệnh nhân đặt lịch khám trực tuyến, tra cứu kết quả xét nghiệm và nhắc lịch tái khám.',
    description: 'Phát triển Web Portal bệnh nhân, trang điều phối bác sĩ và API bảo mật phân quyền dữ liệu y tế.',
    deliverables: 'Web Portal React, API NestJS, cơ chế mã hóa dữ liệu nhạy cảm và hướng dẫn vận hành.',
    skills: ['React', 'NestJS', 'PostgreSQL', 'TypeScript'],
    budgetAmount: 54000000,
    milestoneAmounts: [27000000, 27000000],
    tagPrefix: 'SAIGONCARE',
    tasks: [
      { title: 'Phân hệ Đặt lịch Khám & Quản lý Ca Bác sĩ', description: 'Chống trùng lịch hẹn và tự động phân bổ phòng khám.', submission: 'Hoàn thành module Booking với transaction locking PostgreSQL.' },
      { title: 'Cổng Tra cứu Kết quả Xét nghiệm & Đơn thuốc', description: 'Giao diện thân thiện cho bệnh nhân xem lịch sử khám.', submission: 'Đã bàn giao UI sạch, đạt chuẩn accessibility.' },
      { title: 'Kiểm thử Bảo mật & Phân quyền Dữ liệu Bệnh án', description: 'Đảm bảo RBAC chặt chẽ giữa bệnh nhân, bác sĩ và lễ tân.', submission: 'Pass toàn bộ 35 test case bảo mật và RBAC.' },
    ],
    satisfactionScore: 5,
    feedbackSummary: 'Hệ thống chạy ổn định, giao diện bệnh nhân rất dễ sử dụng, sẽ tiếp tục tài trợ giai đoạn 2.',
  });

  await createCompletedProject({
    enterprise: enterprises[4], // CatLai SmartWMS
    mentor: mentors[4],
    teamMembers: [students[9], students[10], students[11]], // Lý Quang Minh, Ngô Bảo Trâm, Trương Tấn Phát
    title: 'Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS)',
    summary: 'Số hóa nhập xuất tồn kho ngoại quan theo vị trí kệ, quét QR kiểm kê và cảnh báo hàng tồn lâu ngày.',
    description: 'Xây dựng ứng dụng quản trị kho hàng đa chi nhánh, báo cáo nhập xuất tồn và API kết nối máy quét mã vạch.',
    deliverables: 'Backend NestJS, Web Admin React, module xuất báo cáo Excel/PDF và Docker stack.',
    skills: ['NestJS', 'React', 'PostgreSQL', 'Python'],
    budgetAmount: 52000000,
    milestoneAmounts: [26000000, 26000000],
    tagPrefix: 'SMARTWMS',
    tasks: [
      { title: 'Mô hình Sơ đồ Kệ kho & Nhập Xuất Tồn FIFO', description: 'Quản lý lô hàng, hạn sử dụng và vị trí bin trong kho.', submission: 'Hoàn thiện thuật toán xuất kho FIFO/FEFO chính xác 100%.' },
      { title: 'Dashboard Phân tích Vòng quay Hàng tồn kho', description: 'Biểu đồ trực quan theo nhóm hàng và kho bãi.', submission: 'Đã tích hợp biểu đồ phân tích và bộ lọc đa tiêu chí.' },
      { title: 'API Quét mã vạch QR & Đối soát Phiếu kiểm kê', description: 'Xử lý đồng thời nhiều phiên kiểm kê không xung đột.', submission: 'Pass kiểm thử tải 200 phiếu kiểm kê đồng thời.' },
    ],
    satisfactionScore: 4,
    feedbackSummary: 'Tiến độ bàn giao đúng hạn, tài liệu vận hành chi tiết, nhóm phản hồi chỉnh sửa rất nhanh.',
  });

  await createCompletedProject({
    enterprise: enterprises[5], // VietLearn EdTech
    mentor: mentors[5],
    teamMembers: [students[12], students[13], students[14]], // Bùi Mạnh Tiến, Cao Yến Nhi, Dương Tiến Đạt
    title: 'Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS',
    summary: 'Hỗ trợ ngân hàng câu hỏi trắc nghiệm, trộn đề chống gian lận và cấp chứng chỉ PDF kèm mã QR xác thực.',
    description: 'Phát triển hệ thống LMS nhẹ, chịu tải cao cho các kỳ thi đầu vào doanh nghiệp và trung tâm đào tạo.',
    deliverables: 'Web LMS React, Backend NestJS, Docker Compose Production và báo cáo kiểm thử chịu tải.',
    skills: ['Node.js', 'React', 'PostgreSQL', 'Docker'],
    budgetAmount: 50000000,
    milestoneAmounts: [25000000, 25000000],
    tagPrefix: 'VIETLEARN',
    tasks: [
      { title: 'Ngân hàng Câu hỏi & Bộ sinh Đề thi Ngẫu nhiên', description: 'Phân loại độ khó, trộn đáp án và tính điểm tự động.', submission: 'Đã hoàn thành engine sinh đề hỗ trợ 10.000 câu hỏi.' },
      { title: 'Giao diện Phòng thi Trực tuyến & Đồng hồ Đếm ngược', description: 'Tự động lưu đáp án mỗi 15 giây, chống mất bài khi rớt mạng.', submission: 'Đã kiểm thử tính năng auto-save và nộp bài ổn định.' },
      { title: 'Cấp Chứng chỉ Số PDF & Trang Xác thực QR', description: 'Sinh chứng chỉ có mã tra cứu công khai chống làm giả.', submission: 'Hoàn thành tạo chứng chỉ và trang tra cứu công khai.' },
    ],
    satisfactionScore: 5,
    feedbackSummary: 'Sản phẩm hoàn thiện rất tốt, sẵn sàng đưa vào phục vụ các khóa đào tạo ngay lập tức.',
  });
  console.log('✓ Đã hoàn tất 4 Dự án COMPLETED (216 triệu VNĐ ký quỹ & giải ngân 70/20/10, 4 Closure Dossiers).');

  // Helper tạo 1 dự án IN_PROGRESS đang triển khai
  async function createInProgressProject({
    enterprise,
    mentor,
    teamMembers,
    title,
    summary,
    description,
    deliverables,
    skills,
    budgetAmount,
    escrowAmount,
    tagPrefix,
    tasks,
  }) {
    const proj = await api('POST', '/projects/proposals', {
      token: enterprise.token,
      body: {
        title,
        summary,
        description,
        deliverables,
        requiredSkills: skills,
        minTeamSize: 2,
        maxTeamSize: 4,
        durationWeeks: 12,
        budgetAmount,
        requiresInterview: false,
      },
    });
    await api('POST', `/projects/proposals/${proj.id}/submit`, { token: enterprise.token });
    await api('POST', `/lab-admin/proposals/${proj.id}/approve`, {
      token: labadmin.token,
      body: { reviewNote: 'Đề tài thực tiễn cao, duyệt triển khai.' },
    });
    await api('POST', `/lab-admin/projects/${proj.id}/publish`, {
      token: labadmin.token,
      body: { registrationCloseAt: '2027-06-30T23:59:59.000Z', note: 'Công bố mở tuyển.' },
    });
    const inv = await api('POST', `/lab-admin/projects/${proj.id}/mentor-invitations`, {
      token: labadmin.token,
      body: { mentorUserId: mentor.user.id },
    });
    await api('POST', `/mentor/me/invitations/${inv.invitation?.id || inv.id}/accept`, { token: mentor.token });

    const appIds = [];
    for (const member of teamMembers) {
      const app = await api('POST', `/projects/${proj.id}/applications`, {
        token: member.token,
        body: { coverLetter: `Em xin tham gia nhóm phát triển dự án ${title}.` },
      });
      await api('POST', `/mentor/applications/${app.id}/start-review`, { token: mentor.token });
      await api('POST', `/mentor/applications/${app.id}/decision`, {
        token: mentor.token,
        body: { status: 'ACCEPTED', internalNote: 'Phù hợp yêu cầu dự án.' },
      });
      appIds.push(app.id);
    }
    const team = await api('POST', `/mentor/projects/${proj.id}/team`, {
      token: mentor.token,
      body: { applicationIds: appIds },
    });
    await api('POST', `/mentor/teams/${team.id}/leader`, {
      token: mentor.token,
      body: { userId: teamMembers[0].user.id },
    });
    await api('POST', `/lab-admin/projects/${proj.id}/close-recruitment`, {
      token: labadmin.token,
      body: { note: 'Đã đủ nhân sự triển khai.' },
    });
    await api('POST', `/lab-admin/projects/${proj.id}/start-progress`, {
      token: labadmin.token,
      body: { note: 'Khởi động triển khai dự án.' },
    });

    // 3 tasks ở 3 trạng thái: APPROVED, SUBMITTED (chờ duyệt), IN_PROGRESS
    for (let i = 0; i < tasks.length; i++) {
      const assignee = teamMembers[i % teamMembers.length];
      const t = await api('POST', `/mentor/projects/${proj.id}/tasks`, {
        token: mentor.token,
        body: {
          title: tasks[i].title,
          description: tasks[i].description,
          dueAt: '2026-12-28T17:00:00.000Z',
          templateId: 'TASK-PLAN',
          templateVersion: '1.0.0-demo',
        },
      });
      await api('POST', `/mentor/tasks/${t.id}/assignment`, {
        token: mentor.token,
        body: { assignmentType: 'INDIVIDUAL', userId: assignee.user.id },
      });
      await api('POST', `/talent/tasks/${t.id}/start`, { token: assignee.token });
      if (i <= 1) {
        await api('POST', `/talent/tasks/${t.id}/submissions`, {
          token: assignee.token,
          body: { content: tasks[i].submission, templateVersion: '1.0.0-demo' },
        });
      }
      if (i === 0) {
        await api('POST', `/mentor/tasks/${t.id}/review`, {
          token: mentor.token,
          body: { decision: 'APPROVE', note: 'Hoàn thành tốt, chuyển sang sprint tiếp theo.' },
        });
      }
    }

    // Ký quỹ PayOS Đợt 1
    const order = await api('POST', '/payments/orders', {
      token: enterprise.token,
      body: {
        projectId: proj.id,
        milestoneName: `Ký quỹ Cột mốc 1 - ${tagPrefix}`,
        amount: escrowAmount,
        description: `Ky quy dot 1 ${tagPrefix}`,
      },
    });
    await api('POST', `/payments/orders/${order.orderCode}/simulate-signed-webhook`, {
      token: enterprise.token,
      body: { status: 'PAID' },
    });
    const ms1 = await api('POST', '/payments/milestones', {
      token: enterprise.token,
      body: {
        projectId: proj.id,
        title: `Cột mốc 1 - Bàn giao Giai đoạn 1 (${tagPrefix})`,
        description: 'Hoàn thiện kiến trúc cốt lõi và bản demo tính năng chính.',
        amount: escrowAmount,
      },
    });
    await api('POST', `/payments/milestones/${ms1.id}/sync-payos-webhook`, {
      token: enterprise.token,
      body: { orderCode: order.orderCode },
    });

    // 1 báo cáo tiến độ SUBMITTED chờ Mentor duyệt
    const rep = await api('POST', '/talent/me/reports', {
      token: teamMembers[0].token,
      body: {
        projectId: proj.id,
        periodType: 'MONTH',
        periodStart: '2026-12-01',
        periodEnd: '2026-12-15',
        summary: `Cập nhật tiến độ giữa tháng 12 cho dự án ${title}.`,
        progress: 'Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.',
        blockers: 'Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.',
        nextSteps: 'Hoàn tất bàn giao Cột mốc 1 trong tuần tới.',
      },
    });
    await api('POST', `/reports/${rep.id}/submit`, { token: teamMembers[0].token });
    return proj;
  }

  // ============================================================================
  // 4 DỰ ÁN IN_PROGRESS (Đang triển khai thực chiến, 12 Tasks, 4 PayOS Escrow)
  // ============================================================================
  await createInProgressProject({
    enterprise: enterprises[1], // VietITS
    mentor: mentors[1],
    teamMembers: [students[4], students[5], students[3]], // Võ Hoàng Nam, Đoàn Phương Thảo, Phạm Ngọc Linh
    title: 'Hệ thống Giám sát Hành trình & Tối ưu Lộ trình Đội xe Bus Điện',
    summary: 'Theo dõi vị trí GPS thời gian thực, dự báo mức pin và cảnh báo lệch tuyến cho xe buýt điện đô thị.',
    description: 'Dịch vụ thu nhận telemetry MQTT/WebSocket, bản đồ giám sát trực tuyến và ứng dụng tài xế Flutter.',
    deliverables: 'Backend Telemetry API, Bản đồ giám sát Web, Ứng dụng Flutter tài xế.',
    skills: ['Flutter', 'NestJS', 'PostgreSQL', 'MQTT', 'Docker'],
    budgetAmount: 48000000,
    escrowAmount: 24000000,
    tagPrefix: 'EVBUS',
    tasks: [
      { title: 'Dựng Broker MQTT & API lưu trữ tọa độ GPS', description: 'Pipeline nhận gói tin GPS mỗi 5 giây.', submission: 'Đã dựng Mosquitto Broker và NestJS chịu tải 500 msg/s.' },
      { title: 'Màn hình bản đồ theo dõi xe buýt & mức pin (Flutter)', description: 'Hiển thị marker xe buýt điện realtime.', submission: 'Hoàn thiện UI bản đồ OpenStreetMap trên Flutter, mời thầy review PR #42.' },
      { title: 'Báo cáo hiệu suất tiêu thụ điện kWh/km theo tuyến', description: 'Tổng hợp biểu đồ theo khung giờ cao điểm.', submission: '' },
    ],
  });

  await createInProgressProject({
    enterprise: enterprises[6], // SolarMekong IoT
    mentor: mentors[6],
    teamMembers: [students[15], students[16], students[17]], // Vũ Ngọc Hải, Phan Khánh Vy, Mai Huy Hoàng
    title: 'Hệ thống Giám sát Sản lượng Điện Mặt trời Áp mái & Cảnh báo Inverter',
    summary: 'Thu thập dữ liệu công suất phát điện từ biến tần, phát hiện sụt giảm hiệu suất và cảnh báo sự cố tức thời.',
    description: 'Web Dashboard theo dõi 50+ nhà máy điện mặt trời, cảnh báo qua Telegram/Email và báo cáo sản lượng tháng.',
    deliverables: 'API SCADA IoT, Web Dashboard React, module cảnh báo tự động.',
    skills: ['NestJS', 'React', 'PostgreSQL', 'MQTT', 'Docker'],
    budgetAmount: 44000000,
    escrowAmount: 22000000,
    tagPrefix: 'SOLAR',
    tasks: [
      { title: 'Module thu thập dữ liệu Inverter qua Modbus/MQTT', description: 'Chuẩn hóa dữ liệu kW, kWh, nhiệt độ biến tần.', submission: 'Đã kết nối thành công bộ giả lập 50 inverter liên tục 24h.' },
      { title: 'Biểu đồ Công suất phát điện theo Thời gian thực', description: 'So sánh sản lượng thực tế và dự báo bức xạ.', submission: 'Đã đẩy PR #18 biểu đồ công suất theo ngày/tháng.' },
      { title: 'Cảnh báo tự động khi Inverter ngắt kết nối > 5 phút', description: 'Gửi cảnh báo cho kỹ sư vận hành hiện trường.', submission: '' },
    ],
  });

  await createInProgressProject({
    enterprise: enterprises[7], // OmniPlus Commerce
    mentor: mentors[7],
    teamMembers: [students[18], students[19], students[20]], // Tô Vĩnh Thành, Đinh Lan Anh, Lưu Minh Đức
    title: 'Cổng Đồng bộ Tồn kho Đa sàn TMĐT & Quản lý Đơn hàng OmniPlus',
    summary: 'Đồng bộ tồn kho tức thời giữa Shopee, Lazada, TikTok Shop và hệ thống POS cửa hàng vật lý.',
    description: 'Xây dựng bộ kết nối webhook đơn hàng, chống bán âm kho (overselling) và bảng đối soát doanh thu.',
    deliverables: 'Backend Sync Engine, Web Quản lý Đơn hàng, tài liệu API tích hợp.',
    skills: ['Node.js', 'React', 'PostgreSQL', 'Redis'],
    budgetAmount: 46000000,
    escrowAmount: 23000000,
    tagPrefix: 'OMNIPLUS',
    tasks: [
      { title: 'Cơ chế Khóa tồn kho chống Overselling bằng PostgreSQL', description: 'Đảm bảo trừ kho nguyên tử khi có đơn đồng thời.', submission: 'Hoàn tất test đồng thời 100 đơn/giây không sai lệch tồn kho.' },
      { title: 'Màn hình Quản lý Đơn hàng Tập trung & In Phiếu giao', description: 'Lọc theo sàn, trạng thái vận chuyển và in hàng loạt.', submission: 'Hoàn thiện màn hình danh sách đơn và xuất phiếu giao PDF.' },
      { title: 'Đối soát Phí sàn & Công nợ COD theo Tuần', description: 'Tự động khớp đối soát tiền về tài khoản ngân hàng.', submission: '' },
    ],
  });

  await createInProgressProject({
    enterprise: enterprises[2], // BenThanh FinTech
    mentor: mentors[2],
    teamMembers: [students[21], students[22], students[23]], // Châu Mỹ Tâm, Hồ Thiên Phúc, Lâm Tuấn Kiệt
    title: 'Ứng dụng Quản lý Chi phí Công tác & Duyệt Tạm ứng Doanh nghiệp',
    summary: 'Chụp hóa đơn OCR tự động trích xuất số tiền, luồng duyệt nhiều cấp và xuất bảng kê kế toán.',
    description: 'Ứng dụng di động Flutter cho nhân viên, Web duyệt chi cho trưởng bộ phận và kế toán.',
    deliverables: 'App Flutter, Web Kế toán, Backend NestJS + OCR service.',
    skills: ['Flutter', 'React', 'NestJS', 'PostgreSQL'],
    budgetAmount: 40000000,
    escrowAmount: 20000000,
    tagPrefix: 'EXPENSE',
    tasks: [
      { title: 'Luồng Đề nghị Tạm ứng & Phê duyệt 2 cấp', description: 'Hỗ trợ trưởng phòng duyệt và kế toán giải ngân.', submission: 'Đã hoàn thiện state machine duyệt chi và nhật ký kiểm toán.' },
      { title: 'Màn hình Chụp Hóa đơn & Nhập chứng từ trên Flutter', description: 'Nén ảnh, gắn danh mục chi phí và đính kèm chứng từ.', submission: 'Đã hoàn thành màn hình chụp ảnh hóa đơn trên Flutter.' },
      { title: 'Xuất Bảng kê Thanh quyết toán định dạng Excel/CSV', description: 'Tương thích phần mềm kế toán MISA.', submission: '' },
    ],
  });
  console.log('✓ Đã hoàn tất 4 Dự án IN_PROGRESS (89 triệu VNĐ ký quỹ đợt 1, 12 Tasks, 4 Báo cáo chờ duyệt).');

  // ============================================================================
  // 4 DỰ ÁN PUBLISHED (Đang mở tuyển sinh viên + nhiều đơn ứng tuyển thực tế)
  // ============================================================================
  const pubSpecs = [
    {
      enterprise: enterprises[1],
      mentor: mentors[0],
      acceptMentor: true,
      requiresInterview: true,
      title: 'Ứng dụng Mobile Đặt lịch Bảo dưỡng & Theo dõi Sức khỏe Phương tiện',
      summary: 'Giúp chủ xe đặt lịch bảo dưỡng định kỳ, lưu sổ lịch sử sửa chữa điện tử và nhắc đăng kiểm.',
      description: 'Phát triển App Flutter cho khách hàng, Web quản lý xưởng dịch vụ và Backend NestJS.',
      deliverables: 'App Flutter, Web Admin xưởng, Backend API & tài liệu triển khai.',
      skills: ['Flutter', 'React', 'NestJS', 'PostgreSQL'],
      budgetAmount: 36000000,
      applicants: [
        { student: students[3], review: 'INTERVIEW_PASS' },
        { student: students[5], review: 'SUBMITTED' },
        { student: students[24], review: 'UNDER_REVIEW' },
      ],
    },
    {
      enterprise: enterprises[2],
      mentor: mentors[2],
      acceptMentor: false, // Lời mời đang PENDING chờ Mentor phản hồi
      requiresInterview: false,
      title: 'Cổng Đối soát Hóa đơn Điện tử & Phân tích Dòng tiền Doanh nghiệp',
      summary: 'Tự động đọc XML/PDF hóa đơn điện tử, đối chiếu công nợ phải thu/phải trả và cảnh báo dòng tiền.',
      description: 'Xây dựng Web App React + NestJS + PostgreSQL cho phép kế toán tải lên lô hóa đơn và xuất báo cáo.',
      deliverables: 'Hệ thống Web hoàn chỉnh, API xử lý XML hóa đơn và tài liệu hướng dẫn.',
      skills: ['React', 'TypeScript', 'NestJS', 'PostgreSQL'],
      budgetAmount: 42000000,
      applicants: [
        { student: students[19], review: 'NONE' },
        { student: students[24], review: 'NONE' },
      ],
    },
    {
      enterprise: enterprises[3],
      mentor: mentors[3],
      acceptMentor: true,
      requiresInterview: true,
      title: 'Trợ lý AI Hỏi đáp Hướng dẫn Sử dụng Thuốc & Tương tác Dược phẩm',
      summary: 'Tra cứu thông tin hoạt chất, cảnh báo tương tác thuốc và hỗ trợ dược sĩ tư vấn nhanh.',
      description: 'Kết hợp cơ sở dữ liệu dược điển Việt Nam, tìm kiếm ngữ nghĩa và giao diện tra cứu nhanh cho nhà thuốc.',
      deliverables: 'API tra cứu dược phẩm, Web App dược sĩ và bộ dữ liệu kiểm thử.',
      skills: ['Python', 'React', 'PostgreSQL', 'Docker'],
      budgetAmount: 45000000,
      applicants: [
        { student: students[9], review: 'INTERVIEW_PASS' },
        { student: students[10], review: 'SUBMITTED' },
      ],
    },
    {
      enterprise: enterprises[4],
      mentor: mentors[4],
      acceptMentor: true,
      requiresInterview: false,
      title: 'Hệ thống Theo dõi Điều phối Xe Đầu kéo & Bãi Container Rỗng',
      summary: 'Tối ưu ghép chuyến hai chiều giúp giảm tỷ lệ xe chạy rỗng và theo dõi trạng thái container depot.',
      description: 'Xây dựng nền tảng kết nối nhà xe và depot, quản lý lệnh cấp rỗng và tính cước vận chuyển tự động.',
      deliverables: 'Web Điều phối, Backend NestJS, bản đồ tuyến vận tải.',
      skills: ['NestJS', 'React', 'PostgreSQL', 'TypeScript'],
      budgetAmount: 38000000,
      applicants: [
        { student: students[2], review: 'UNDER_REVIEW' },
        { student: students[14], review: 'SUBMITTED' },
      ],
    },
  ];

  for (const spec of pubSpecs) {
    const p = await api('POST', '/projects/proposals', {
      token: spec.enterprise.token,
      body: {
        title: spec.title,
        summary: spec.summary,
        description: spec.description,
        deliverables: spec.deliverables,
        requiredSkills: spec.skills,
        minTeamSize: 2,
        maxTeamSize: 4,
        durationWeeks: 10,
        budgetAmount: spec.budgetAmount,
        requiresInterview: spec.requiresInterview,
      },
    });
    await api('POST', `/projects/proposals/${p.id}/submit`, { token: spec.enterprise.token });
    await api('POST', `/lab-admin/proposals/${p.id}/approve`, {
      token: labadmin.token,
      body: { reviewNote: 'Đề xuất đạt chuẩn LabOdc, phê duyệt mở tuyển.' },
    });
    await api('POST', `/lab-admin/projects/${p.id}/publish`, {
      token: labadmin.token,
      body: { registrationCloseAt: '2027-06-30T23:59:59.000Z', note: 'Đang mở nhận hồ sơ sinh viên UTH.' },
    });
    const inv = await api('POST', `/lab-admin/projects/${p.id}/mentor-invitations`, {
      token: labadmin.token,
      body: { mentorUserId: spec.mentor.user.id },
    });
    if (spec.acceptMentor) {
      await api('POST', `/mentor/me/invitations/${inv.invitation?.id || inv.id}/accept`, { token: spec.mentor.token });
    }
    for (const ap of spec.applicants) {
      const app = await api('POST', `/projects/${p.id}/applications`, {
        token: ap.student.token,
        body: { coverLetter: `Em rất quan tâm đề tài "${spec.title}" và mong muốn được tham gia đóng góp.` },
      });
      if (spec.acceptMentor && ap.review === 'UNDER_REVIEW') {
        await api('POST', `/mentor/applications/${app.id}/start-review`, { token: spec.mentor.token });
      } else if (spec.acceptMentor && ap.review === 'INTERVIEW_PASS') {
        await api('POST', `/mentor/applications/${app.id}/start-review`, { token: spec.mentor.token });
        await api('POST', `/mentor/applications/${app.id}/interview-result`, {
          token: spec.mentor.token,
          body: { outcome: 'PASS', internalNote: 'Ứng viên trả lời phỏng vấn tốt, nắm vững nền tảng.' },
        });
      }
    }
  }
  console.log('✓ Đã hoàn tất 4 Dự án PUBLISHED đang mở tuyển (kèm 9 đơn ứng tuyển đa trạng thái).');

  // ============================================================================
  // 2 DỰ ÁN SUBMITTED (Chờ Lab Admin thẩm định trực tiếp trên hàng đợi)
  // ============================================================================
  const submittedSpecs = [
    {
      enterprise: enterprises[0],
      title: 'Hệ thống AI Nhận diện Biển số & Điều tiết Bãi đỗ xe Thông minh UTH',
      summary: 'Tự động nhận diện biển số xe ra vào khuôn viên trường, thống kê chỗ trống và thanh toán không tiền mặt.',
      description: 'Kết hợp mô hình OCR biển số, camera IP RTSP, Backend NestJS quản lý vé tháng và giao diện bảo vệ.',
      deliverables: 'Module nhận diện biển số, Backend quản lý bãi xe, Dashboard giám sát.',
      skills: ['Python', 'NestJS', 'React', 'Docker'],
      budgetAmount: 55000000,
      requiresInterview: true,
    },
    {
      enterprise: enterprises[5],
      title: 'Hệ thống Gợi ý Lộ trình Học tập Cá nhân hóa bằng AI cho Sinh viên',
      summary: 'Phân tích kỹ năng hiện có và mục tiêu nghề nghiệp để gợi ý môn học, dự án LabOdc và tài liệu phù hợp.',
      description: 'Xây dựng recommendation engine, hồ sơ năng lực trực quan và tích hợp dữ liệu dự án thực tế.',
      deliverables: 'Recommendation API, Web Portal sinh viên và báo cáo đánh giá độ chính xác.',
      skills: ['Python', 'TypeScript', 'React', 'PostgreSQL'],
      budgetAmount: 34000000,
      requiresInterview: false,
    },
  ];
  for (const s of submittedSpecs) {
    const p = await api('POST', '/projects/proposals', {
      token: s.enterprise.token,
      body: {
        title: s.title,
        summary: s.summary,
        description: s.description,
        deliverables: s.deliverables,
        requiredSkills: s.skills,
        minTeamSize: 3,
        maxTeamSize: 5,
        durationWeeks: 12,
        budgetAmount: s.budgetAmount,
        requiresInterview: s.requiresInterview,
      },
    });
    await api('POST', `/projects/proposals/${p.id}/submit`, { token: s.enterprise.token });
  }
  console.log('✓ Đã tạo 2 Dự án SUBMITTED chờ Lab Admin thẩm định.');

  // ============================================================================
  // 2 DỰ ÁN DRAFT (Bản nháp của Doanh nghiệp)
  // ============================================================================
  const draftSpecs = [
    {
      enterprise: enterprises[2],
      title: 'Dashboard Phân tích Chuỗi cung ứng Lạnh (Cold Chain IoT)',
      summary: 'Theo dõi nhiệt độ, độ ẩm container lạnh theo thời gian thực và cảnh báo ngưỡng an toàn thực phẩm.',
      description: 'Bản nháp đề xuất dự án cho đợt tuyển sinh viên học kỳ tiếp theo.',
      deliverables: 'Web Dashboard IoT, hệ thống cảnh báo email/SMS và báo cáo nhật ký nhiệt độ.',
      skills: ['React', 'Node.js', 'PostgreSQL'],
      budgetAmount: 30000000,
    },
    {
      enterprise: enterprises[6],
      title: 'Cổng Giao dịch Tín chỉ Carbon & Báo cáo ESG Doanh nghiệp',
      summary: 'Tính toán lượng phát thải CO2 tiết kiệm từ năng lượng tái tạo và xuất báo cáo ESG định kỳ.',
      description: 'Đang hoàn thiện chi tiết tiêu chí kỹ thuật trước khi gửi Lab thẩm định.',
      deliverables: 'Web ESG Reporting, API tính toán phát thải và tài liệu kiểm toán.',
      skills: ['TypeScript', 'NestJS', 'React', 'PostgreSQL'],
      budgetAmount: 48000000,
    },
  ];
  for (const d of draftSpecs) {
    await api('POST', '/projects/proposals', {
      token: d.enterprise.token,
      body: {
        title: d.title,
        summary: d.summary,
        description: d.description,
        deliverables: d.deliverables,
        requiredSkills: d.skills,
        minTeamSize: 2,
        maxTeamSize: 4,
        durationWeeks: 10,
        budgetAmount: d.budgetAmount,
        requiresInterview: false,
      },
    });
  }
  console.log('✓ Đã tạo 2 Dự án DRAFT bản nháp.');

  // 5. Ghi nhận Governance Overview từ System Admin
  try {
    await api('GET', '/system-admin/governance/overview', { token: sysadmin.token });
  } catch {
    // optional
  }

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`\n=== HOÀN TẤT NẠP DỮ LIỆU QUY MÔ LỚN TRONG ${elapsedSec}s! ===`);
  console.log('Tổng quan: 46 tài khoản | 10 Doanh nghiệp | 8 Mentor | 25 Sinh viên | 16 Dự án | 305 triệu VNĐ Escrow & PayOS');
  console.log(`Mật khẩu chung các tài khoản mẫu: ${DEFAULT_PASS}`);
}

main().catch((err) => {
  console.error('\n❌ SEED THẤT BẠI:', err.message);
  process.exit(1);
});
