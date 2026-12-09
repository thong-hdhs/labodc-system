import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

const PUBLIC_OPERATIONS = new Set<string>([
  'GET:/api/v1/health',
  'POST:/api/v1/auth/login',
  'POST:/api/v1/auth/register',
  'POST:/api/v1/auth/refresh',
  'GET:/api/v1/projects/public',
  'GET:/api/v1/projects/public/{id}',
  'GET:/api/v1/projects/{id}/recruitment-eligibility',
  'GET:/api/v1/talent/discovery/projects',
  'GET:/api/v1/talent/discovery/projects/{projectId}',
  'POST:/api/v1/payments/webhooks/payos',
  'GET:/api/v1/payments/orders/{orderCode}/return-check',
]);

const REQUEST_BODY_EXAMPLES: Record<string, Record<string, unknown>> = {
  'POST:/api/v1/auth/refresh': {
    refreshToken: '<paste-refresh-token>',
  },
  'PUT:/api/v1/talent/me/profile': {
    studentId: '2251120001',
    fullName: 'Lê Thị Talent',
    faculty: 'Công nghệ thông tin',
    major: 'Kỹ thuật phần mềm',
    cohort: 'K2022',
    bio: 'Sinh viên năm cuối chuyên ngành Fullstack NestJS & React.',
    skills: ['NestJS', 'React', 'PostgreSQL', 'Docker'],
    certifications: ['AWS Cloud Practitioner'],
  },
  'POST:/api/v1/enterprises/profile': {
    companyName: 'Công ty Cổ phần Công nghệ Đối tác UTH',
    taxCode: '0312345678',
    industry: 'Phát triển phần mềm & Logistics',
    address: '02 Võ Oanh, Phường 25, Bình Thạnh, TP.HCM',
    website: 'https://uthpartner.vn',
    description: 'Doanh nghiệp đối tác tài trợ dự án thực chiến tại LabOdc.',
    representativeName: 'Nguyễn Văn Đại Diện',
    contactEmail: 'contact@uthpartner.vn',
    contactPhone: '0901234567',
  },
  'PUT:/api/v1/enterprises/profile/me': {
    companyName: 'Công ty Cổ phần Công nghệ Đối tác UTH (Cập nhật)',
    taxCode: '0312345678',
    industry: 'Phát triển phần mềm & AI Logistics',
    address: '02 Võ Oanh, Phường 25, Bình Thạnh, TP.HCM',
    website: 'https://uthpartner.vn',
    description: 'Doanh nghiệp đối tác chiến lược UTH LabOdc.',
    representativeName: 'Nguyễn Văn Đại Diện',
    contactEmail: 'contact@uthpartner.vn',
    contactPhone: '0901234567',
  },
  'PATCH:/api/v1/enterprises/{id}/verify': {
    status: 'VERIFIED',
    note: 'Đã đối chiếu mã số thuế hợp lệ trên cổng thông tin doanh nghiệp.',
  },
  'POST:/api/v1/projects/proposals': {
    title: 'Hệ thống Quản lý Đội xe & Kho vận Thông minh UTH',
    summary: 'Xây dựng nền tảng theo dõi lộ trình, đơn hàng và tối ưu tồn kho thời gian thực.',
    description:
      'Phát triển hệ thống Backend NestJS + PostgreSQL, Web Dashboard React và ứng dụng Mobile cho đội vận hành.',
    deliverables: 'Source code đầy đủ, Docker Compose, tài liệu Swagger API và báo cáo kiểm thử E2E.',
    requiredSkills: ['NestJS', 'React', 'PostgreSQL', 'Docker'],
    minTeamSize: 2,
    maxTeamSize: 5,
    durationWeeks: 10,
    budgetAmount: 50000000,
    requiresInterview: false,
  },
  'POST:/api/v1/lab-admin/proposals/{id}/approve': {
    reviewNote: 'Đề xuất dự án rõ ràng, phù hợp năng lực sinh viên LabOdc.',
  },
  'POST:/api/v1/lab-admin/proposals/{id}/request-info': {
    reasonCode: 'MISSING_SCOPE',
    reasonNote: 'Vui lòng bổ sung chi tiết tiêu chí nghiệm thu cho từng cột mốc bàn giao.',
  },
  'POST:/api/v1/lab-admin/projects/{id}/publish': {
    registrationCloseAt: '2027-03-31T23:59:59.000Z',
    note: 'Công bố mở nhận đơn ứng tuyển chính thức.',
  },
  'POST:/api/v1/lab-admin/projects/{projectId}/mentor-invitations': {
    mentorUserId: '00000000-0000-4000-8000-000000000004',
  },
  'POST:/api/v1/mentor/applications/{applicationId}/interview-result': {
    outcome: 'PASS',
    internalNote: 'Ứng viên nắm vững kiến thức NestJS, PostgreSQL và Docker.',
  },
  'POST:/api/v1/mentor/applications/{applicationId}/decision': {
    status: 'ACCEPTED',
    internalNote: 'Đủ điều kiện tham gia nhóm dự án.',
  },
  'POST:/api/v1/mentor/projects/{projectId}/team': {
    applicationIds: ['<accepted-application-uuid-1>', '<accepted-application-uuid-2>'],
  },
  'POST:/api/v1/mentor/teams/{teamId}/leader': {
    userId: '00000000-0000-4000-8000-000000000005',
  },
  'POST:/api/v1/mentor/projects/{projectId}/tasks': {
    title: 'Thiết kế kiến trúc CSDL PostgreSQL & TypeORM Entities',
    description: 'Hoàn thiện schema, entity và kiểm thử kết nối Docker.',
    dueAt: '2027-01-15T17:00:00.000Z',
    templateId: 'TASK-PLAN',
    templateVersion: '1.0.0-demo',
  },
  'POST:/api/v1/mentor/tasks/{taskId}/assignment': {
    assignmentType: 'INDIVIDUAL',
    userId: '00000000-0000-4000-8000-000000000006',
  },
  'POST:/api/v1/talent/tasks/{taskId}/submissions': {
    content: 'Đã hoàn thành PR #12 kèm bộ test tích hợp trên PostgreSQL container.',
    templateVersion: '1.0.0-demo',
  },
  'POST:/api/v1/mentor/tasks/{taskId}/review': {
    decision: 'APPROVE',
    note: 'Chất lượng code sạch, pass toàn bộ test.',
  },
  'POST:/api/v1/talent/me/reports': {
    periodType: 'MONTH',
    periodStart: '2026-12-01',
    periodEnd: '2026-12-31',
    summary: 'Hoàn thành giai đoạn khởi tạo kiến trúc, ORM và Docker hóa toàn hệ thống.',
    progress: 'Đã chuyển đổi 100% module sang TypeORM + PostgreSQL và dựng Swagger.',
    blockers: 'Không có vướng mắc.',
    nextSteps: 'Triển khai giai đoạn kiểm thử nghiệm thu cột mốc tài chính.',
  },
  'POST:/api/v1/mentor/projects/{projectId}/evaluations': {
    subjectUserId: '00000000-0000-4000-8000-000000000006',
    periodStart: '2026-12-01',
    periodEnd: '2026-12-31',
    criteria: [
      { criterion: 'Kỹ năng kỹ thuật & chất lượng code', feedback: 'Rất tốt, chủ động viết test.' },
      { criterion: 'Phối hợp nhóm & đúng hạn', feedback: 'Hoàn thành đúng cam kết sprint.' },
    ],
    overallFeedback: 'Sinh viên thể hiện năng lực xuất sắc trong giai đoạn 1.',
  },
  'POST:/api/v1/talent/evaluations/{evaluationId}/feedback': {
    feedback: 'Em cảm ơn thầy đã nhận xét chi tiết, em sẽ tiếp tục phát huy ở sprint tới ạ!',
  },
  'POST:/api/v1/payments/orders': {
    projectId: '<project-uuid>',
    milestoneName: 'Đợt 1 - Tạm ứng khởi động dự án',
    amount: 20000000,
    description: 'Tam ung dot 1',
  },
  'POST:/api/v1/payments/milestones': {
    projectId: '<project-uuid>',
    title: 'Cột mốc 1 - Bàn giao MVP Backend & Web',
    description: 'Hoàn thành API NestJS, PostgreSQL TypeORM và giao diện quản trị.',
    amount: 25000000,
  },
  'POST:/api/v1/payments/milestones/{id}/submit-deliverable': {
    deliverableUrl: 'https://github.com/uth-labodc/project-deliverable/releases/tag/v1.0.0',
    deliverableNote: 'Bàn giao đầy đủ mã nguồn, Docker Compose và báo cáo test.',
  },
  'POST:/api/v1/payments/milestones/{id}/accept-and-split': {
    reviewNote: 'Nghiệm thu đạt yêu cầu, đồng ý giải ngân 70/20/10.',
    markProjectCompleted: true,
  },
};

function inferTagFromPath(routePath: string): string {
  if (routePath.startsWith('/api/v1/auth')) return '1. Auth & Identity';
  if (routePath.startsWith('/api/v1/enterprises')) return '2. Enterprise KYC';
  if (routePath.startsWith('/api/v1/projects')) return '3. Projects & Proposals';
  if (routePath.startsWith('/api/v1/lab-admin')) return '4. Lab Admin Review';
  if (
    routePath.startsWith('/api/v1/talent/discovery') ||
    routePath.startsWith('/api/v1/talent/me/profile') ||
    routePath.startsWith('/api/v1/talent/profiles')
  ) {
    return '5. Talent Profile & Discovery';
  }
  if (
    routePath.includes('/applications') ||
    routePath.includes('/invitations')
  ) {
    return '6. Applications & Mentor Review';
  }
  if (routePath.includes('/team')) return '7. Teams Formation';
  if (routePath.includes('/tasks') || routePath.includes('/templates')) {
    return '8. Tasks & Milestones';
  }
  if (
    routePath.includes('/reports') ||
    routePath.includes('/evaluations') ||
    routePath.includes('/contributions') ||
    routePath.includes('/allocation-proposals') ||
    routePath.includes('/performance')
  ) {
    return '9. Reports & Evaluations';
  }
  if (routePath.includes('/files')) return '10. Files (Cloudinary)';
  if (routePath.startsWith('/api/v1/payments')) return '11. Payments & Escrow 70/20/10';
  return '12. System Admin & Governance';
}

export function setupSwagger(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('LabOdc API — Enterprise-Student Collaboration Platform (UTH)')
    .setDescription(
      [
        'Hệ thống API thực tế kết nối **PostgreSQL + TypeORM** (tự động đồng bộ schema, không dùng mock data).',
        '',
        '### Hướng dẫn test nhanh trên Swagger:',
        '1. Gọi `POST /api/v1/auth/login` (mật khẩu mặc định tài khoản khởi tạo: `ChangeMe_LabOdc@2026!`) hoặc `POST /api/v1/auth/register` để tạo tài khoản mới.',
        '2. Copy `accessToken` trong response, bấm nút **Authorize** ở góc phải trên cùng và dán token vào.',
        '3. Thực hiện bất kỳ API nào theo phân quyền vai trò (`SYSTEM_ADMIN`, `LAB_ADMIN`, `ENTERPRISE`, `MENTOR`, `TALENT_LEADER`, `TALENT`).',
      ].join('\n'),
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Nhập JWT accessToken nhận được từ /api/v1/auth/login hoặc /register',
      },
      'bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  for (const [routePath, pathItem] of Object.entries(document.paths)) {
    const methods = ['get', 'post', 'put', 'patch', 'delete'] as const;
    for (const method of methods) {
      const operation = pathItem?.[method];
      if (!operation) continue;

      const opKey = `${method.toUpperCase()}:${routePath}`;
      operation.tags = [inferTagFromPath(routePath)];

      if (!PUBLIC_OPERATIONS.has(opKey)) {
        operation.security = [{ bearer: [] }];
      }

      if (
        (method === 'post' || method === 'put' || method === 'patch') &&
        !operation.requestBody
      ) {
        const example = REQUEST_BODY_EXAMPLES[opKey] ?? {};
        operation.requestBody = {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                additionalProperties: true,
              },
              example,
            },
          },
        };
      }
    }
  }

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      tagsSorter: 'alpha',
    },
    customSiteTitle: 'LabOdc Swagger API Docs',
  });

  return document;
}
