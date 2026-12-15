--
-- PostgreSQL database dump
--

\restrict v6nNTIOzUxXfdgaaQl6vzXHQ6aHJy08Yu2e03FKFwInfKItpTxdmlz49aDoY0BF

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

DROP INDEX IF EXISTS public."IDX_fd60b050be36015b7758a64266";
DROP INDEX IF EXISTS public."IDX_f6b7a8ecb4453c8bc30ea0e2af";
DROP INDEX IF EXISTS public."IDX_f03d891ee27175404c71299965";
DROP INDEX IF EXISTS public."IDX_eda1019f6a530b5aceb6ea5a70";
DROP INDEX IF EXISTS public."IDX_ecb3793180c14ea46bbe815cff";
DROP INDEX IF EXISTS public."IDX_e9a521e1d3eb4d1da47a0142b3";
DROP INDEX IF EXISTS public."IDX_e896120bbc1b35d7fcb8dd81e9";
DROP INDEX IF EXISTS public."IDX_e63914a5045232ff60254af6f2";
DROP INDEX IF EXISTS public."IDX_e4f0fc29e48886c615f9b88c2d";
DROP INDEX IF EXISTS public."IDX_e06f09fc50f7218a58270e5d55";
DROP INDEX IF EXISTS public."IDX_dd39dff186b16ee565edefb23d";
DROP INDEX IF EXISTS public."IDX_d95a87318392465ab663a32cc4";
DROP INDEX IF EXISTS public."IDX_d949f5539250aaa8bba14cf79e";
DROP INDEX IF EXISTS public."IDX_d8127a29530f276b19cf563a44";
DROP INDEX IF EXISTS public."IDX_cb54f2631956d0e3a5dc42b919";
DROP INDEX IF EXISTS public."IDX_c93ab38de62e5a04484642db2d";
DROP INDEX IF EXISTS public."IDX_c42c059bec98bbf2ddabae27d1";
DROP INDEX IF EXISTS public."IDX_c08b274048c786c6e9fa8be940";
DROP INDEX IF EXISTS public."IDX_bad1a6e6b0706fb1906247dbcb";
DROP INDEX IF EXISTS public."IDX_a27865a7be17886e3088f4a650";
DROP INDEX IF EXISTS public."IDX_9d78fa14fe3e7d78b7e092a3c2";
DROP INDEX IF EXISTS public."IDX_97672ac88f789774dd47f7c8be";
DROP INDEX IF EXISTS public."IDX_95c89251e967da449d0a9c9b8f";
DROP INDEX IF EXISTS public."IDX_8e02f911192897094a081e6823";
DROP INDEX IF EXISTS public."IDX_85efd695a5b8bfc3577105d2eb";
DROP INDEX IF EXISTS public."IDX_84321847d73c10f201359e112a";
DROP INDEX IF EXISTS public."IDX_7d05e3362e760d66e66b7b4dce";
DROP INDEX IF EXISTS public."IDX_6f0de6bb441be35361b5f04311";
DROP INDEX IF EXISTS public."IDX_68b008b46d5c9f1b49ae92b6f1";
DROP INDEX IF EXISTS public."IDX_632f9e29f27acda8f6407c9abd";
DROP INDEX IF EXISTS public."IDX_62b6a70490a035103c8fd62125";
DROP INDEX IF EXISTS public."IDX_6088f7175e91072a0bac68d754";
DROP INDEX IF EXISTS public."IDX_5d66a4f1b9b361fdb4e92e8e82";
DROP INDEX IF EXISTS public."IDX_5d094e4b98bc628431cf262bde";
DROP INDEX IF EXISTS public."IDX_50f96cd0c03e78ed51687fcf32";
DROP INDEX IF EXISTS public."IDX_4aa49f93e8462e33c95ca62730";
DROP INDEX IF EXISTS public."IDX_48c2f4146cbf1a93bab50a48dc";
DROP INDEX IF EXISTS public."IDX_48268f493bbf70ef7ff1e98908";
DROP INDEX IF EXISTS public."IDX_480032bb717e2700f05f02688c";
DROP INDEX IF EXISTS public."IDX_43326bdcbcafb418158e6d204c";
DROP INDEX IF EXISTS public."IDX_4072d2ff8e9ee23e9e03e5f672";
DROP INDEX IF EXISTS public."IDX_3c91f2092c73a48c0b56d5b95d";
DROP INDEX IF EXISTS public."IDX_35d168bd386baa81557b209aa0";
DROP INDEX IF EXISTS public."IDX_342dbd93a2c668d4f8448af490";
DROP INDEX IF EXISTS public."IDX_2ec61a0d5c7e5a4d70bf521513";
DROP INDEX IF EXISTS public."IDX_2e3a5381c9894fabbc6b26d082";
DROP INDEX IF EXISTS public."IDX_2053cdc665a9ccffa9a27e801b";
DROP INDEX IF EXISTS public."IDX_1ed4287c6f2f92f5d51953a7b8";
DROP INDEX IF EXISTS public."IDX_1974f0066f8125ca1d548f524d";
DROP INDEX IF EXISTS public."IDX_195e4ab3a0c3d55aa2d1e35a3b";
DROP INDEX IF EXISTS public."IDX_15a62bc0773f1aad781132beac";
DROP INDEX IF EXISTS public."IDX_0f68daceccb038943f156ee2c1";
DROP INDEX IF EXISTS public."IDX_03c82619d37f3e241bc77cbcca";
DROP INDEX IF EXISTS public."IDX_01ea752e76d6b87146638d4c51";
DROP INDEX IF EXISTS public."IDX_01620b46973f9dd61d8bd92872";
DROP INDEX IF EXISTS public."IDX_011644f3a0a872733be53ebec1";
ALTER TABLE IF EXISTS ONLY public.talent_profiles DROP CONSTRAINT IF EXISTS "UQ_f03d891ee27175404c712999654";
ALTER TABLE IF EXISTS ONLY public.enterprise_profiles DROP CONSTRAINT IF EXISTS "UQ_e9a521e1d3eb4d1da47a0142b3a";
ALTER TABLE IF EXISTS ONLY public.projects DROP CONSTRAINT IF EXISTS "UQ_d95a87318392465ab663a32cc4f";
ALTER TABLE IF EXISTS ONLY public.project_change_requests DROP CONSTRAINT IF EXISTS "UQ_cb54f2631956d0e3a5dc42b9191";
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS "UQ_97672ac88f789774dd47f7c8be3";
ALTER TABLE IF EXISTS ONLY public.project_teams DROP CONSTRAINT IF EXISTS "UQ_8e02f911192897094a081e6823b";
ALTER TABLE IF EXISTS ONLY public.project_milestones DROP CONSTRAINT IF EXISTS "UQ_6f0de6bb441be35361b5f04311c";
ALTER TABLE IF EXISTS ONLY public.file_assets DROP CONSTRAINT IF EXISTS "UQ_5d094e4b98bc628431cf262bdee";
ALTER TABLE IF EXISTS ONLY public.project_closure_dossiers DROP CONSTRAINT IF EXISTS "UQ_4aa49f93e8462e33c95ca62730f";
ALTER TABLE IF EXISTS ONLY public.enterprise_profiles DROP CONSTRAINT IF EXISTS "UQ_35d168bd386baa81557b209aa0e";
ALTER TABLE IF EXISTS ONLY public.financial_dispute_tickets DROP CONSTRAINT IF EXISTS "UQ_2ec61a0d5c7e5a4d70bf5215131";
ALTER TABLE IF EXISTS ONLY public.project_closure_dossiers DROP CONSTRAINT IF EXISTS "UQ_2e3a5381c9894fabbc6b26d082c";
ALTER TABLE IF EXISTS ONLY public.payment_orders DROP CONSTRAINT IF EXISTS "UQ_1ed4287c6f2f92f5d51953a7b89";
ALTER TABLE IF EXISTS ONLY public.payment_webhook_events DROP CONSTRAINT IF EXISTS "UQ_011644f3a0a872733be53ebec1f";
ALTER TABLE IF EXISTS ONLY public.team_audit_events DROP CONSTRAINT IF EXISTS "PK_ed95ce3b9f8ee0a2751f6af9fd1";
ALTER TABLE IF EXISTS ONLY public.enterprise_profiles DROP CONSTRAINT IF EXISTS "PK_ed347c3fa667bf48b581f29dd2b";
ALTER TABLE IF EXISTS ONLY public.application_review_events DROP CONSTRAINT IF EXISTS "PK_dac6e4ef3d16746aa672eea61dc";
ALTER TABLE IF EXISTS ONLY public.contributions DROP CONSTRAINT IF EXISTS "PK_ca2b4f39eb9e32a61278c711f79";
ALTER TABLE IF EXISTS ONLY public.talent_profiles DROP CONSTRAINT IF EXISTS "PK_c5735de7605665c0d137fe045fa";
ALTER TABLE IF EXISTS ONLY public.auth_audit_logs DROP CONSTRAINT IF EXISTS "PK_be11d76bd32256469e1a14a97db";
ALTER TABLE IF EXISTS ONLY public.team_allocation_proposals DROP CONSTRAINT IF EXISTS "PK_b994d66b7434b3bfb061d313ffc";
ALTER TABLE IF EXISTS ONLY public.project_tasks DROP CONSTRAINT IF EXISTS "PK_b1b6204912a6f44133df3a4518b";
ALTER TABLE IF EXISTS ONLY public.project_audit_logs DROP CONSTRAINT IF EXISTS "PK_a49e044f704b6e238f33576073e";
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS "PK_a3ffb1c0c8416b9fc6f907b7433";
ALTER TABLE IF EXISTS ONLY public.project_change_requests DROP CONSTRAINT IF EXISTS "PK_9df827633d28ed6adcb97962aec";
ALTER TABLE IF EXISTS ONLY public.mentor_invitations DROP CONSTRAINT IF EXISTS "PK_9750e50ab25c27923bad6018da2";
ALTER TABLE IF EXISTS ONLY public.applications DROP CONSTRAINT IF EXISTS "PK_938c0a27255637bde919591888f";
ALTER TABLE IF EXISTS ONLY public.team_member_payout_allocations DROP CONSTRAINT IF EXISTS "PK_900fcb31dc734812b191196a0ac";
ALTER TABLE IF EXISTS ONLY public.system_admin_records DROP CONSTRAINT IF EXISTS "PK_85bb1da2d4a8eaecae5ea80a5f8";
ALTER TABLE IF EXISTS ONLY public.payment_webhook_events DROP CONSTRAINT IF EXISTS "PK_750875e71d97974be92cee813ba";
ALTER TABLE IF EXISTS ONLY public.ledger_entries DROP CONSTRAINT IF EXISTS "PK_6efcb84411d3f08b08450ae75d5";
ALTER TABLE IF EXISTS ONLY public.file_assets DROP CONSTRAINT IF EXISTS "PK_6e7152202cfe8068f9b35048896";
ALTER TABLE IF EXISTS ONLY public.task_state_events DROP CONSTRAINT IF EXISTS "PK_6c680d64c7d6c39cd567357c912";
ALTER TABLE IF EXISTS ONLY public.system_governance_accounts DROP CONSTRAINT IF EXISTS "PK_6b5fd532980fabba4687d23d1e3";
ALTER TABLE IF EXISTS ONLY public.report_state_events DROP CONSTRAINT IF EXISTS "PK_627f650074d46f417aeee14b08d";
ALTER TABLE IF EXISTS ONLY public.projects DROP CONSTRAINT IF EXISTS "PK_6271df0a7aed1d6c0691ce6ac50";
ALTER TABLE IF EXISTS ONLY public.disbursement_allocations DROP CONSTRAINT IF EXISTS "PK_5e7e13467f64eac75147c709471";
ALTER TABLE IF EXISTS ONLY public.financial_dispute_tickets DROP CONSTRAINT IF EXISTS "PK_5d1c8ddbe810ed86eeb7b5cc7ce";
ALTER TABLE IF EXISTS ONLY public.system_governance_logs DROP CONSTRAINT IF EXISTS "PK_5c174999da5628e47c2081db19f";
ALTER TABLE IF EXISTS ONLY public.application_state_history DROP CONSTRAINT IF EXISTS "PK_5971bd6c7832ca2717bc53a4b42";
ALTER TABLE IF EXISTS ONLY public.project_closure_dossiers DROP CONSTRAINT IF EXISTS "PK_576b14fb401fd149c8a12121933";
ALTER TABLE IF EXISTS ONLY public.project_settlement_reports DROP CONSTRAINT IF EXISTS "PK_50fa19898e67db1ecc532c5683e";
ALTER TABLE IF EXISTS ONLY public.talent_evaluations DROP CONSTRAINT IF EXISTS "PK_4ef611f85ff3451092e84154146";
ALTER TABLE IF EXISTS ONLY public.disbursement_payout_orders DROP CONSTRAINT IF EXISTS "PK_47fba0e96db0acd591cfacb5c2a";
ALTER TABLE IF EXISTS ONLY public.mentor_assignment_history DROP CONSTRAINT IF EXISTS "PK_3ffd1c47788c6a4b6bd93764ab8";
ALTER TABLE IF EXISTS ONLY public.system_runtime_configs DROP CONSTRAINT IF EXISTS "PK_1ba2f34e61ef7d40f2e665ac323";
ALTER TABLE IF EXISTS ONLY public.progress_reports DROP CONSTRAINT IF EXISTS "PK_175179020a43d5ec75ab1d6a04f";
ALTER TABLE IF EXISTS ONLY public.payment_orders DROP CONSTRAINT IF EXISTS "PK_158dd178010c39759305293a149";
ALTER TABLE IF EXISTS ONLY public.mentor_project_assignments DROP CONSTRAINT IF EXISTS "PK_1403b94197d150ffe54e56b274b";
ALTER TABLE IF EXISTS ONLY public.file_access_history DROP CONSTRAINT IF EXISTS "PK_13e930c9698ec3611990a8d7570";
ALTER TABLE IF EXISTS ONLY public.project_milestones DROP CONSTRAINT IF EXISTS "PK_0c561300a12c6ba3ad793dff4b8";
ALTER TABLE IF EXISTS ONLY public.project_teams DROP CONSTRAINT IF EXISTS "PK_01a9679008fec32d42fe331ff10";
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.team_member_payout_allocations;
DROP TABLE IF EXISTS public.team_audit_events;
DROP TABLE IF EXISTS public.team_allocation_proposals;
DROP TABLE IF EXISTS public.task_state_events;
DROP TABLE IF EXISTS public.talent_profiles;
DROP TABLE IF EXISTS public.talent_evaluations;
DROP TABLE IF EXISTS public.system_runtime_configs;
DROP TABLE IF EXISTS public.system_governance_logs;
DROP TABLE IF EXISTS public.system_governance_accounts;
DROP TABLE IF EXISTS public.system_admin_records;
DROP TABLE IF EXISTS public.report_state_events;
DROP TABLE IF EXISTS public.projects;
DROP TABLE IF EXISTS public.project_teams;
DROP TABLE IF EXISTS public.project_tasks;
DROP TABLE IF EXISTS public.project_settlement_reports;
DROP TABLE IF EXISTS public.project_milestones;
DROP TABLE IF EXISTS public.project_closure_dossiers;
DROP TABLE IF EXISTS public.project_change_requests;
DROP TABLE IF EXISTS public.project_audit_logs;
DROP TABLE IF EXISTS public.progress_reports;
DROP TABLE IF EXISTS public.payment_webhook_events;
DROP TABLE IF EXISTS public.payment_orders;
DROP TABLE IF EXISTS public.mentor_project_assignments;
DROP TABLE IF EXISTS public.mentor_invitations;
DROP TABLE IF EXISTS public.mentor_assignment_history;
DROP TABLE IF EXISTS public.ledger_entries;
DROP TABLE IF EXISTS public.financial_dispute_tickets;
DROP TABLE IF EXISTS public.file_assets;
DROP TABLE IF EXISTS public.file_access_history;
DROP TABLE IF EXISTS public.enterprise_profiles;
DROP TABLE IF EXISTS public.disbursement_payout_orders;
DROP TABLE IF EXISTS public.disbursement_allocations;
DROP TABLE IF EXISTS public.contributions;
DROP TABLE IF EXISTS public.auth_audit_logs;
DROP TABLE IF EXISTS public.applications;
DROP TABLE IF EXISTS public.application_state_history;
DROP TABLE IF EXISTS public.application_review_events;
DROP EXTENSION IF EXISTS "uuid-ossp";
--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: application_review_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.application_review_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    application_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    action character varying(32) NOT NULL,
    interview_outcome character varying(24),
    internal_note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: application_state_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.application_state_history (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    application_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    from_status character varying(24),
    to_status character varying(24) NOT NULL,
    reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.applications (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    applicant_user_id uuid NOT NULL,
    status character varying(24) DEFAULT 'SUBMITTED'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    withdrawn_at timestamp with time zone
);


--
-- Name: auth_audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auth_audit_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    actor_id uuid NOT NULL,
    actor_role character varying(32) NOT NULL,
    action character varying(64) NOT NULL,
    entity_type character varying(64) NOT NULL,
    ip_address character varying(120),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: contributions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contributions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    team_id uuid NOT NULL,
    user_id uuid NOT NULL,
    recorded_by uuid NOT NULL,
    period_start character varying(32) NOT NULL,
    period_end character varying(32) NOT NULL,
    description text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: disbursement_allocations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.disbursement_allocations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    milestone_id uuid NOT NULL,
    recipient_role character varying(24) NOT NULL,
    percentage integer NOT NULL,
    amount bigint NOT NULL,
    remainder_absorbed bigint DEFAULT '0'::bigint NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    status character varying(24) DEFAULT 'COMPLETED'::character varying NOT NULL,
    disbursed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: disbursement_payout_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.disbursement_payout_orders (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    milestone_id uuid NOT NULL,
    recipient_role character varying(24) NOT NULL,
    amount bigint NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    status character varying(24) DEFAULT 'PAID_OUT'::character varying NOT NULL,
    bank_transfer_ref character varying(120) NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    executed_by uuid NOT NULL,
    executed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: enterprise_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.enterprise_profiles (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    owner_user_id uuid NOT NULL,
    company_name character varying(255) NOT NULL,
    tax_code character varying(30) NOT NULL,
    industry character varying(150) NOT NULL,
    address text NOT NULL,
    website character varying(255),
    description text,
    representative_name character varying(150) NOT NULL,
    contact_email character varying(255) NOT NULL,
    contact_phone character varying(30) NOT NULL,
    verification_status character varying(32) DEFAULT 'PENDING_VERIFICATION'::character varying NOT NULL,
    verified_by uuid,
    verified_at timestamp with time zone,
    verification_note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: file_access_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.file_access_history (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    file_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    action character varying(32) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: file_assets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.file_assets (
    id uuid NOT NULL,
    owner_user_id uuid NOT NULL,
    category character varying(24) NOT NULL,
    file_name character varying(255) NOT NULL,
    mime_type character varying(120) NOT NULL,
    size_bytes bigint NOT NULL,
    task_id uuid,
    report_id uuid,
    project_id uuid,
    team_id uuid,
    cloudinary_public_id text NOT NULL,
    resource_type character varying(16) NOT NULL,
    format character varying(16) NOT NULL,
    status character varying(24) DEFAULT 'PENDING_UPLOAD'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    uploaded_at timestamp with time zone
);


--
-- Name: financial_dispute_tickets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.financial_dispute_tickets (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    code character varying(64) NOT NULL,
    project_id uuid NOT NULL,
    milestone_id uuid NOT NULL,
    raised_by_user_id uuid NOT NULL,
    raised_by_role character varying(32) NOT NULL,
    reason text NOT NULL,
    evidence_url text,
    status character varying(40) DEFAULT 'OPEN'::character varying NOT NULL,
    resolution_note text,
    resolved_by uuid,
    resolved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ledger_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ledger_entries (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    milestone_id uuid NOT NULL,
    order_code bigint NOT NULL,
    entry_type character varying(32) NOT NULL,
    direction character varying(16) NOT NULL,
    amount bigint NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    beneficiary_role character varying(32) NOT NULL,
    description text NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: mentor_assignment_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mentor_assignment_history (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    mentor_user_id uuid NOT NULL,
    action character varying(16) NOT NULL,
    assigned_by uuid NOT NULL,
    assigned_at timestamp with time zone NOT NULL
);


--
-- Name: mentor_invitations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mentor_invitations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    mentor_user_id uuid NOT NULL,
    invited_by uuid NOT NULL,
    status character varying(24) DEFAULT 'PENDING'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    responded_at timestamp with time zone
);


--
-- Name: mentor_project_assignments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mentor_project_assignments (
    project_id uuid NOT NULL,
    mentor_user_id uuid NOT NULL,
    assigned_by uuid NOT NULL,
    assigned_at timestamp with time zone NOT NULL
);


--
-- Name: payment_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_orders (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    order_code bigint NOT NULL,
    project_id uuid NOT NULL,
    enterprise_user_id uuid NOT NULL,
    milestone_name character varying(150) NOT NULL,
    amount bigint NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    payment_mode character varying(20) DEFAULT 'SANDBOX'::character varying NOT NULL,
    status character varying(24) DEFAULT 'PENDING_PAYMENT'::character varying NOT NULL,
    description character varying(255) NOT NULL,
    return_url text NOT NULL,
    cancel_url text NOT NULL,
    checkout_url text NOT NULL,
    qr_code text NOT NULL,
    signature character varying(255) NOT NULL,
    paid_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_webhook_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_webhook_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    provider character varying(30) DEFAULT 'PAYOS'::character varying NOT NULL,
    idempotency_key character varying(180) NOT NULL,
    order_code bigint NOT NULL,
    raw_payload jsonb NOT NULL,
    signature character varying(255) NOT NULL,
    processed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: progress_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.progress_reports (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    team_id uuid,
    author_user_id uuid NOT NULL,
    author_role character varying(24) NOT NULL,
    period_type character varying(16) NOT NULL,
    period_start character varying(32) NOT NULL,
    period_end character varying(32) NOT NULL,
    summary text NOT NULL,
    progress text NOT NULL,
    blockers text DEFAULT ''::text NOT NULL,
    next_steps text NOT NULL,
    status character varying(24) DEFAULT 'DRAFT'::character varying NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    reviewer_user_id uuid,
    review_note text,
    revisions jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_audit_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    actor_role character varying(32) NOT NULL,
    action character varying(100) NOT NULL,
    from_status character varying(32),
    to_status character varying(32) NOT NULL,
    reason_code character varying(64),
    reason_note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_change_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_change_requests (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    code character varying(64) NOT NULL,
    project_id uuid NOT NULL,
    project_code character varying(64) NOT NULL,
    project_title character varying(255) NOT NULL,
    company_name character varying(255) NOT NULL,
    enterprise_user_id uuid NOT NULL,
    request_type character varying(32) NOT NULL,
    status character varying(32) NOT NULL,
    reason text NOT NULL,
    impact_summary text NOT NULL,
    proposed_deliverables text,
    proposed_budget_amount bigint,
    proposed_duration_weeks integer,
    proposed_max_team_size integer,
    financial_settlement_note text,
    reviewed_by uuid,
    review_note text,
    reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_closure_dossiers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_closure_dossiers (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    dossier_code character varying(64) NOT NULL,
    project_id uuid NOT NULL,
    project_code character varying(64) NOT NULL,
    project_title character varying(255) NOT NULL,
    project_status character varying(32) NOT NULL,
    enterprise_user_id uuid NOT NULL,
    company_name character varying(255) NOT NULL,
    satisfaction_score integer NOT NULL,
    would_sponsor_again boolean NOT NULL,
    feedback_summary text NOT NULL,
    final_deliverable_archive_url text,
    total_escrow_deposited_vnd bigint NOT NULL,
    total_disbursed_702010_vnd bigint NOT NULL,
    total_refunded_vnd bigint NOT NULL,
    signed_off_by uuid NOT NULL,
    signed_off_role character varying(32) NOT NULL,
    signed_off_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_milestones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_milestones (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    enterprise_user_id uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    amount bigint NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    order_code bigint NOT NULL,
    status character varying(24) DEFAULT 'PLANNED'::character varying NOT NULL,
    deliverable_url text,
    deliverable_note text,
    submitted_by uuid,
    submitted_at timestamp with time zone,
    accepted_by uuid,
    accepted_at timestamp with time zone,
    revision_count integer DEFAULT 0 NOT NULL,
    last_revision_note text,
    refunded_at timestamp with time zone,
    refund_reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_settlement_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_settlement_reports (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    milestone_id uuid,
    reporting_week integer NOT NULL,
    completion_percentage integer NOT NULL,
    health_status character varying(24) NOT NULL,
    summary text NOT NULL,
    blockers text,
    evidence_url text,
    submitted_by uuid NOT NULL,
    submitted_role character varying(32) NOT NULL,
    review_status character varying(32) NOT NULL,
    reviewed_by uuid,
    review_note text,
    reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_tasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_tasks (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    team_id uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    due_at character varying(64),
    status character varying(32) DEFAULT 'PLANNED'::character varying NOT NULL,
    assignment_type character varying(24),
    assigned_user_id uuid,
    template_id character varying(64) NOT NULL,
    template_version character varying(64) NOT NULL,
    created_by uuid NOT NULL,
    submissions jsonb DEFAULT '[]'::jsonb NOT NULL,
    milestones jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: project_teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_teams (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    status character varying(24) DEFAULT 'FORMING'::character varying NOT NULL,
    created_by uuid NOT NULL,
    members jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.projects (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    code character varying(64) NOT NULL,
    enterprise_id uuid,
    company_name character varying(255) NOT NULL,
    owner_user_id uuid NOT NULL,
    title character varying(255) NOT NULL,
    summary text DEFAULT ''::text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    deliverables text DEFAULT ''::text NOT NULL,
    required_skills jsonb DEFAULT '[]'::jsonb NOT NULL,
    min_team_size integer DEFAULT 3 NOT NULL,
    max_team_size integer DEFAULT 5 NOT NULL,
    duration_weeks integer DEFAULT 8 NOT NULL,
    budget_amount bigint DEFAULT '0'::bigint NOT NULL,
    requires_interview boolean DEFAULT false NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    attachment_url character varying(500),
    status character varying(32) DEFAULT 'DRAFT'::character varying NOT NULL,
    reason_code character varying(64),
    review_note text,
    registration_open_at timestamp with time zone,
    registration_close_at timestamp with time zone,
    submitted_at timestamp with time zone,
    approved_by uuid,
    approved_at timestamp with time zone,
    published_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: report_state_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.report_state_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    report_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    action character varying(32) NOT NULL,
    from_status character varying(24),
    to_status character varying(24) NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: system_admin_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_admin_records (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    kind character varying(64) NOT NULL,
    payload jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: system_governance_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_governance_accounts (
    user_id uuid NOT NULL,
    email character varying(255) NOT NULL,
    full_name character varying(160) NOT NULL,
    role character varying(32) NOT NULL,
    status character varying(24) NOT NULL,
    last_reason text,
    updated_by character varying(120) NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: system_governance_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_governance_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    actor_user_id uuid NOT NULL,
    actor_role character varying(32) NOT NULL,
    action character varying(64) NOT NULL,
    target_id character varying(120) NOT NULL,
    summary text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: system_runtime_configs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_runtime_configs (
    key character varying(64) NOT NULL,
    value jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: talent_evaluations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.talent_evaluations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    team_id uuid NOT NULL,
    subject_user_id uuid NOT NULL,
    mentor_user_id uuid NOT NULL,
    period_start character varying(32) NOT NULL,
    period_end character varying(32) NOT NULL,
    criteria jsonb DEFAULT '[]'::jsonb NOT NULL,
    overall_feedback text NOT NULL,
    status character varying(24) DEFAULT 'EVALUATION_DRAFT'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    finalized_at timestamp with time zone,
    candidate_acknowledged_at timestamp with time zone,
    candidate_feedback text,
    candidate_feedback_at timestamp with time zone,
    events jsonb DEFAULT '[]'::jsonb NOT NULL
);


--
-- Name: talent_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.talent_profiles (
    user_id uuid NOT NULL,
    email character varying(255) NOT NULL,
    avatar_file_id uuid,
    student_id character varying(64) NOT NULL,
    full_name character varying(160) NOT NULL,
    faculty character varying(160),
    major character varying(160),
    cohort character varying(80),
    bio text,
    skills jsonb DEFAULT '[]'::jsonb NOT NULL,
    certifications jsonb DEFAULT '[]'::jsonb NOT NULL,
    portfolio_items jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: task_state_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.task_state_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    target_type character varying(16) NOT NULL,
    target_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    from_status character varying(32),
    to_status character varying(32) NOT NULL,
    action character varying(32) NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: team_allocation_proposals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_allocation_proposals (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    team_id uuid NOT NULL,
    proposer_user_id uuid NOT NULL,
    reviewer_user_id uuid NOT NULL,
    team_updated_at character varying(64) NOT NULL,
    period_start character varying(32) NOT NULL,
    period_end character varying(32) NOT NULL,
    allocations jsonb DEFAULT '[]'::jsonb NOT NULL,
    member_user_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    rationale text NOT NULL,
    status character varying(24) DEFAULT 'PENDING'::character varying NOT NULL,
    review_note text,
    events jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: team_audit_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_audit_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    team_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    action character varying(32) NOT NULL,
    subject_user_id uuid,
    previous_user_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: team_member_payout_allocations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_member_payout_allocations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    project_id uuid NOT NULL,
    milestone_id uuid NOT NULL,
    member_user_id uuid NOT NULL,
    member_name character varying(160) NOT NULL,
    member_role character varying(24) NOT NULL,
    contribution_percentage integer NOT NULL,
    allocated_amount bigint NOT NULL,
    remainder_absorbed bigint DEFAULT '0'::bigint NOT NULL,
    currency character varying(10) DEFAULT 'VND'::character varying NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    full_name character varying(160) NOT NULL,
    role character varying(32) NOT NULL,
    status character varying(24) DEFAULT 'ACTIVE'::character varying NOT NULL,
    token_revoked_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Data for Name: application_review_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.application_review_events (id, application_id, actor_user_id, action, interview_outcome, internal_note, created_at) FROM stdin;
1a287a83-3cf0-4848-b73e-8f95344b1a92	ebad1842-b0f7-4955-919d-4078bead71d3	00000000-0000-4000-8000-000000000004	REVIEW_STARTED	\N	\N	2026-12-15 08:06:41.276229+00
69534d3c-4639-4e92-8d53-cb47756711d6	ebad1842-b0f7-4955-919d-4078bead71d3	00000000-0000-4000-8000-000000000004	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:41.309556+00
022d3bd8-7a7c-441f-8f67-b0c6b13f4d83	a5be160b-be59-4089-8646-01803666635e	00000000-0000-4000-8000-000000000004	REVIEW_STARTED	\N	\N	2026-12-15 08:06:41.359123+00
b5278bbc-1aa9-492f-90a3-fe84579a3427	a5be160b-be59-4089-8646-01803666635e	00000000-0000-4000-8000-000000000004	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:41.399613+00
74566b71-fc00-47f0-8636-424728e1e43f	b8e31e80-b797-4c36-a234-79ced1ef4764	00000000-0000-4000-8000-000000000004	REVIEW_STARTED	\N	\N	2026-12-15 08:06:41.471492+00
7624bc67-491d-4553-98d0-024877b4a41e	b8e31e80-b797-4c36-a234-79ced1ef4764	00000000-0000-4000-8000-000000000004	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:41.509036+00
900f2740-1b50-4824-91d9-295d0571930e	d13e72c9-d0b0-4688-800b-42156a0da8b8	37911fdd-86e9-49ae-91af-0327a50269c2	REVIEW_STARTED	\N	\N	2026-12-15 08:06:43.223823+00
85f6c2a9-ad4a-43f5-b322-032b3a6431b0	d13e72c9-d0b0-4688-800b-42156a0da8b8	37911fdd-86e9-49ae-91af-0327a50269c2	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:43.257447+00
05c5c004-9cd4-4211-b196-9ce5d1e6cd65	03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c	37911fdd-86e9-49ae-91af-0327a50269c2	REVIEW_STARTED	\N	\N	2026-12-15 08:06:43.323662+00
d21da74d-3b77-4095-be03-8460ff76c4a2	03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c	37911fdd-86e9-49ae-91af-0327a50269c2	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:43.362766+00
de0a7048-609b-4b89-9347-ea63c459b036	90527d88-746c-4c5b-8122-2894654aefcf	37911fdd-86e9-49ae-91af-0327a50269c2	REVIEW_STARTED	\N	\N	2026-12-15 08:06:43.456073+00
9a441e6e-7239-4858-b8a2-b16cb30429aa	90527d88-746c-4c5b-8122-2894654aefcf	37911fdd-86e9-49ae-91af-0327a50269c2	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:43.497646+00
cae06dc4-d7a7-4519-9ab2-21235d3a9a81	081cd042-1ec3-450f-a475-5067199f497b	321d6433-e607-4667-a5f6-efc2883b4972	REVIEW_STARTED	\N	\N	2026-12-15 08:06:44.972786+00
6d7270e4-ced3-4243-ba66-724a3a3ba78f	081cd042-1ec3-450f-a475-5067199f497b	321d6433-e607-4667-a5f6-efc2883b4972	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:45.003681+00
717cc8d7-312c-48af-9e14-2b8c4c76569d	3b856523-5480-4239-a66f-6a410e7e1c52	321d6433-e607-4667-a5f6-efc2883b4972	REVIEW_STARTED	\N	\N	2026-12-15 08:06:45.054036+00
9537144d-a88a-4e61-8438-91efe29c0cd1	3b856523-5480-4239-a66f-6a410e7e1c52	321d6433-e607-4667-a5f6-efc2883b4972	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:45.085451+00
79535ea5-dbe4-4f5c-9967-68016f9f310d	73166021-981b-47aa-90cf-c45445512d08	321d6433-e607-4667-a5f6-efc2883b4972	REVIEW_STARTED	\N	\N	2026-12-15 08:06:45.127995+00
d4a04d6c-8848-4b30-a08d-c3ce147f899f	73166021-981b-47aa-90cf-c45445512d08	321d6433-e607-4667-a5f6-efc2883b4972	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:45.165179+00
baedfe28-fa2e-476b-af47-293173a1561f	0f1589db-3488-468a-b42f-6d9e44a65ec5	82e011a4-1303-4875-b474-9b0c4c055b72	REVIEW_STARTED	\N	\N	2026-12-15 08:06:47.099964+00
48c097da-50e5-465f-b690-3eac44795de5	0f1589db-3488-468a-b42f-6d9e44a65ec5	82e011a4-1303-4875-b474-9b0c4c055b72	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:47.161853+00
8d0c4504-8b8e-48ba-a939-fce782e18845	1efd572f-7a43-4fdf-bd77-c253a6b4d981	82e011a4-1303-4875-b474-9b0c4c055b72	REVIEW_STARTED	\N	\N	2026-12-15 08:06:47.228186+00
488f2e6a-8d22-44fd-b27b-8f36fe494b99	1efd572f-7a43-4fdf-bd77-c253a6b4d981	82e011a4-1303-4875-b474-9b0c4c055b72	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:47.260331+00
c6570207-d507-47c0-855d-96c68bb3054f	6770c364-709f-4bd7-a0af-ab0ce6285b80	82e011a4-1303-4875-b474-9b0c4c055b72	REVIEW_STARTED	\N	\N	2026-12-15 08:06:47.316366+00
7b9bc008-4b9e-4289-9b3f-6d0e92b36f97	6770c364-709f-4bd7-a0af-ab0ce6285b80	82e011a4-1303-4875-b474-9b0c4c055b72	APPLICATION_DECISION	\N	Đáp ứng tốt yêu cầu kỹ thuật của dự án.	2026-12-15 08:06:47.353514+00
4d80f669-b7ea-4735-b166-5886deae2c77	d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	REVIEW_STARTED	\N	\N	2026-12-15 08:06:49.044524+00
2de02eff-8cda-4242-89bb-bad266d27d65	d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:49.080487+00
a5b94416-fee9-49d2-8279-2f70ea1683d6	16f0cef4-1734-4564-b339-3dac09f02119	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	REVIEW_STARTED	\N	\N	2026-12-15 08:06:49.138407+00
e735b58b-2f9d-48c5-a9e5-a79687f6f0f7	16f0cef4-1734-4564-b339-3dac09f02119	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:49.176918+00
50b69805-6f80-40d4-9dd4-fda25b4c7f1b	f817ac81-49bb-449c-8a56-2b78ec0ef36e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	REVIEW_STARTED	\N	\N	2026-12-15 08:06:49.245161+00
ddd63c5f-c60d-43f3-b844-1e8d3c1a05ec	f817ac81-49bb-449c-8a56-2b78ec0ef36e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:49.296505+00
7a23dba7-59ce-465c-937a-fbb40011e0e0	75c80be7-ddaf-4245-9c79-1497a9d4a537	2133001b-ccc0-4d98-be57-ee48528f00fc	REVIEW_STARTED	\N	\N	2026-12-15 08:06:50.098313+00
55e5f10f-987b-4d2b-95d7-072b41c7ab24	75c80be7-ddaf-4245-9c79-1497a9d4a537	2133001b-ccc0-4d98-be57-ee48528f00fc	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:50.143682+00
90e13888-2c59-45a9-8751-6fe6d69e79ca	28607649-91e8-46c5-87b4-cfdccf0101ea	2133001b-ccc0-4d98-be57-ee48528f00fc	REVIEW_STARTED	\N	\N	2026-12-15 08:06:50.193528+00
7dba56ab-c114-4dd1-aa8f-97866543415b	28607649-91e8-46c5-87b4-cfdccf0101ea	2133001b-ccc0-4d98-be57-ee48528f00fc	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:50.232434+00
27ed90cd-a44d-4439-8408-9159ad6ad963	8b9935e8-5ff7-4f52-867d-35cb49ee82df	2133001b-ccc0-4d98-be57-ee48528f00fc	REVIEW_STARTED	\N	\N	2026-12-15 08:06:50.276053+00
185f00c3-f7aa-4b8b-883f-2411f66ec95f	8b9935e8-5ff7-4f52-867d-35cb49ee82df	2133001b-ccc0-4d98-be57-ee48528f00fc	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:50.301579+00
1c3a1e81-6905-4308-ab52-5b9d66630721	5965ccf4-41bd-4829-8392-c6cfb4e9139e	ea300cea-795f-4e38-9c4d-d745777eede6	REVIEW_STARTED	\N	\N	2026-12-15 08:06:50.88712+00
2c69a9c3-0627-4fd3-83d1-4945dc0ea3fe	5965ccf4-41bd-4829-8392-c6cfb4e9139e	ea300cea-795f-4e38-9c4d-d745777eede6	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:50.917723+00
3a7b88ba-4404-4c99-80f7-1a0a37c0e3d7	5c964be6-ba14-4a15-bc33-05c0f1a1c056	ea300cea-795f-4e38-9c4d-d745777eede6	REVIEW_STARTED	\N	\N	2026-12-15 08:06:50.970098+00
ffb694be-60b8-4d3b-bbcc-402837b96354	5c964be6-ba14-4a15-bc33-05c0f1a1c056	ea300cea-795f-4e38-9c4d-d745777eede6	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:51.006837+00
82687cb1-cf07-482f-852f-d5e6d346c738	fd4bf3b2-749f-41d5-84ef-03bfd11aed6e	ea300cea-795f-4e38-9c4d-d745777eede6	REVIEW_STARTED	\N	\N	2026-12-15 08:06:51.068107+00
bd157068-8939-4b53-b2f7-81996a3fb436	fd4bf3b2-749f-41d5-84ef-03bfd11aed6e	ea300cea-795f-4e38-9c4d-d745777eede6	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:51.104456+00
8418cf86-5fd6-4568-ae98-893aa466a943	515afa2b-2b76-4238-a8c2-0730562a3754	4a305d5c-a900-42f4-8550-b2dca3605b83	REVIEW_STARTED	\N	\N	2026-12-15 08:06:51.834257+00
139d4489-68d3-4639-b262-7bb186d9503c	515afa2b-2b76-4238-a8c2-0730562a3754	4a305d5c-a900-42f4-8550-b2dca3605b83	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:51.866418+00
96d724d4-7610-4c11-868f-8efd149a8967	202a6eb4-bced-4bee-b26a-f35b16305f8f	4a305d5c-a900-42f4-8550-b2dca3605b83	REVIEW_STARTED	\N	\N	2026-12-15 08:06:51.922354+00
c9e457da-cda6-497e-a5e8-9e49450ebc78	202a6eb4-bced-4bee-b26a-f35b16305f8f	4a305d5c-a900-42f4-8550-b2dca3605b83	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:51.94966+00
3dbdec0c-8bbf-45fb-ae06-509788349e32	84eeb78b-a440-40b5-80f9-e31373e966cf	4a305d5c-a900-42f4-8550-b2dca3605b83	REVIEW_STARTED	\N	\N	2026-12-15 08:06:51.986659+00
83e20ef6-c919-4627-ae76-e8c711f954da	84eeb78b-a440-40b5-80f9-e31373e966cf	4a305d5c-a900-42f4-8550-b2dca3605b83	APPLICATION_DECISION	\N	Phù hợp yêu cầu dự án.	2026-12-15 08:06:52.015994+00
07448d91-fd46-4142-962a-13ec0ddc9de2	847688fc-002c-49c2-b3db-607a4b0dc105	00000000-0000-4000-8000-000000000004	REVIEW_STARTED	\N	\N	2026-12-15 08:06:52.76485+00
77ed58d5-e782-42bb-bdd6-8a65ffaf1d56	847688fc-002c-49c2-b3db-607a4b0dc105	00000000-0000-4000-8000-000000000004	INTERVIEW_RESULT	PASS	Ứng viên trả lời phỏng vấn tốt, nắm vững nền tảng.	2026-12-15 08:06:52.815368+00
b9d53456-ed73-456b-a600-641482ef2007	70ff6c67-a039-4fd4-80cb-5e7601a84b39	00000000-0000-4000-8000-000000000004	REVIEW_STARTED	\N	\N	2026-12-15 08:06:52.882095+00
bd0d94da-5ea3-455a-9cf9-e179b03a27a1	66f23018-6eea-4e3e-896c-19624d90ed66	37911fdd-86e9-49ae-91af-0327a50269c2	REVIEW_STARTED	\N	\N	2026-12-15 08:06:53.223298+00
0a5eafe8-1f9b-4711-8c9c-f8c595f83d24	66f23018-6eea-4e3e-896c-19624d90ed66	37911fdd-86e9-49ae-91af-0327a50269c2	INTERVIEW_RESULT	PASS	Ứng viên trả lời phỏng vấn tốt, nắm vững nền tảng.	2026-12-15 08:06:53.250599+00
dae1beba-f4c4-45ce-8aa5-ed1dc2d8c5a4	bd87f1ce-62a6-477c-86fc-4f018df1725e	321d6433-e607-4667-a5f6-efc2883b4972	REVIEW_STARTED	\N	\N	2026-12-15 08:06:53.501038+00
\.


--
-- Data for Name: application_state_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.application_state_history (id, application_id, actor_user_id, from_status, to_status, reason, created_at) FROM stdin;
57f56214-9365-4b6e-b52b-47a0e65aee24	ebad1842-b0f7-4955-919d-4078bead71d3	00000000-0000-4000-8000-000000000005	\N	SUBMITTED	\N	2026-12-15 08:06:41.252133+00
3edd4a47-a306-4309-9f7a-a9788848dcec	ebad1842-b0f7-4955-919d-4078bead71d3	00000000-0000-4000-8000-000000000004	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:41.287107+00
b3268261-e79e-4522-a9ff-dfb290779c3d	ebad1842-b0f7-4955-919d-4078bead71d3	00000000-0000-4000-8000-000000000004	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:41.319619+00
c9cca684-c32f-442e-9347-03bb521fcecd	a5be160b-be59-4089-8646-01803666635e	00000000-0000-4000-8000-000000000006	\N	SUBMITTED	\N	2026-12-15 08:06:41.343921+00
4556a347-6e23-46fd-a437-538266463438	a5be160b-be59-4089-8646-01803666635e	00000000-0000-4000-8000-000000000004	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:41.3696+00
dd7714ad-fe97-4b53-a4cf-37587b5b6b59	a5be160b-be59-4089-8646-01803666635e	00000000-0000-4000-8000-000000000004	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:41.416265+00
24fd5109-2bf6-41e8-a243-784e67b771f9	b8e31e80-b797-4c36-a234-79ced1ef4764	54fc58bc-af4e-4788-b084-b9c59bf23d90	\N	SUBMITTED	\N	2026-12-15 08:06:41.451275+00
2114233f-42be-44f8-b9b4-6ba1ee13c3e3	b8e31e80-b797-4c36-a234-79ced1ef4764	00000000-0000-4000-8000-000000000004	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:41.484411+00
57d98018-d298-42a8-aae4-10a0eebef9fb	b8e31e80-b797-4c36-a234-79ced1ef4764	00000000-0000-4000-8000-000000000004	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:41.52054+00
b0aeaa17-f89e-4b32-91b5-78aa0689f42a	d13e72c9-d0b0-4688-800b-42156a0da8b8	9648bad2-83fa-4ed7-a29c-adc31aa24b82	\N	SUBMITTED	\N	2026-12-15 08:06:43.20346+00
8e0e0159-8af3-466d-8475-770226c35600	d13e72c9-d0b0-4688-800b-42156a0da8b8	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:43.233482+00
844f373e-933c-4d83-a782-4214a000ba4c	d13e72c9-d0b0-4688-800b-42156a0da8b8	37911fdd-86e9-49ae-91af-0327a50269c2	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:43.268868+00
e438b09f-30ae-4e43-b9a5-021cd49a9f4e	03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c	77fb863f-2546-475a-8c39-e836b7f33eb9	\N	SUBMITTED	\N	2026-12-15 08:06:43.304694+00
52a92970-14a7-40b2-9cb4-e46196075ed1	03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:43.332284+00
d34c0f83-346e-4cb3-916c-016c44911273	03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c	37911fdd-86e9-49ae-91af-0327a50269c2	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:43.371601+00
809b7863-4140-4361-8d2e-c41d0aedabbb	90527d88-746c-4c5b-8122-2894654aefcf	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	\N	SUBMITTED	\N	2026-12-15 08:06:43.442965+00
0d1bdce2-ac6d-4b43-aea4-ba5a1a2de1a7	90527d88-746c-4c5b-8122-2894654aefcf	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:43.466118+00
70d6c122-74d8-41a5-afae-fd7846e59ce4	90527d88-746c-4c5b-8122-2894654aefcf	37911fdd-86e9-49ae-91af-0327a50269c2	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:43.508056+00
ecc311a6-96dc-40cd-89cb-338953abe4cd	081cd042-1ec3-450f-a475-5067199f497b	349b9003-34d5-467d-bec6-5d8956f9784f	\N	SUBMITTED	\N	2026-12-15 08:06:44.960912+00
e32744db-0c62-457b-b2c3-d865084a0f31	081cd042-1ec3-450f-a475-5067199f497b	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:44.980249+00
eee3694c-42cc-43d5-9494-4f634fe71f04	081cd042-1ec3-450f-a475-5067199f497b	321d6433-e607-4667-a5f6-efc2883b4972	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:45.014594+00
658efbd4-f762-4ec2-91ef-824d23562c79	3b856523-5480-4239-a66f-6a410e7e1c52	795646db-0dd3-4dc3-a14f-c188d998884d	\N	SUBMITTED	\N	2026-12-15 08:06:45.042141+00
8e538835-81d4-4c52-a0d2-32172e067701	3b856523-5480-4239-a66f-6a410e7e1c52	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:45.061492+00
bfece461-7cf5-4dff-ba79-aadf197fdea0	3b856523-5480-4239-a66f-6a410e7e1c52	321d6433-e607-4667-a5f6-efc2883b4972	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:45.092775+00
86e8d7e0-0823-4a33-83d7-579568f62219	73166021-981b-47aa-90cf-c45445512d08	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	\N	SUBMITTED	\N	2026-12-15 08:06:45.11571+00
8638c109-231d-4916-a2de-c1924a39131d	73166021-981b-47aa-90cf-c45445512d08	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:45.138895+00
776e45db-b608-427d-a34a-c92da20afe6c	73166021-981b-47aa-90cf-c45445512d08	321d6433-e607-4667-a5f6-efc2883b4972	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:45.174712+00
3d13672e-72fc-4f0b-97ee-773e92635108	0f1589db-3488-468a-b42f-6d9e44a65ec5	3593bbad-3412-468c-8bb9-f0883f983215	\N	SUBMITTED	\N	2026-12-15 08:06:47.080795+00
93850e96-e771-4a54-bd51-b23e1b620636	0f1589db-3488-468a-b42f-6d9e44a65ec5	82e011a4-1303-4875-b474-9b0c4c055b72	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:47.115331+00
59f8d447-19d8-4a6f-98cd-bc03b33085a9	0f1589db-3488-468a-b42f-6d9e44a65ec5	82e011a4-1303-4875-b474-9b0c4c055b72	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:47.172832+00
33b7eab6-3d53-4321-86c5-9237802cd29b	1efd572f-7a43-4fdf-bd77-c253a6b4d981	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	\N	SUBMITTED	\N	2026-12-15 08:06:47.21308+00
1635d005-96e3-44ec-ad87-cf6bb96f8434	1efd572f-7a43-4fdf-bd77-c253a6b4d981	82e011a4-1303-4875-b474-9b0c4c055b72	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:47.237926+00
6d35d179-c836-4295-a6cf-7d2601c81600	1efd572f-7a43-4fdf-bd77-c253a6b4d981	82e011a4-1303-4875-b474-9b0c4c055b72	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:47.269271+00
791e0b89-5895-48a4-b86d-fa035b1aea33	6770c364-709f-4bd7-a0af-ab0ce6285b80	2670a34f-b4a9-453f-b724-744ace4617c7	\N	SUBMITTED	\N	2026-12-15 08:06:47.30267+00
585c2a0a-c9f6-4b29-83a5-c289f10b42cc	6770c364-709f-4bd7-a0af-ab0ce6285b80	82e011a4-1303-4875-b474-9b0c4c055b72	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:47.323843+00
7c80f4dd-fffb-4272-8344-f5c147a81c4a	6770c364-709f-4bd7-a0af-ab0ce6285b80	82e011a4-1303-4875-b474-9b0c4c055b72	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:47.361418+00
262e89a9-c17e-42c4-8c22-43c9f9df431c	d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	\N	SUBMITTED	\N	2026-12-15 08:06:49.029508+00
1dbdae6f-66ac-4952-87bf-55e8f0e4ec4a	d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:49.053551+00
6b701c49-613e-4f12-afdb-106a7e9f92e3	d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:49.090333+00
877a97ed-06bd-483a-8df0-1f44e745f0bb	16f0cef4-1734-4564-b339-3dac09f02119	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	\N	SUBMITTED	\N	2026-12-15 08:06:49.119689+00
2b0c75ce-dd73-44d1-957c-1749a3ceea78	16f0cef4-1734-4564-b339-3dac09f02119	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:49.154173+00
93f19045-51ad-499f-bb38-443298d867f5	16f0cef4-1734-4564-b339-3dac09f02119	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:49.187505+00
43266877-ea22-40a7-857f-f141bff91f81	f817ac81-49bb-449c-8a56-2b78ec0ef36e	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	\N	SUBMITTED	\N	2026-12-15 08:06:49.227675+00
bf87c59d-86f6-4928-9d48-1acea9f33962	f817ac81-49bb-449c-8a56-2b78ec0ef36e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:49.256464+00
7fb2d8dc-ef1e-4e55-9c71-3c32f9e8d708	f817ac81-49bb-449c-8a56-2b78ec0ef36e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:49.31102+00
0c493c63-ed5b-4c5e-bb0f-c9535a4566d6	75c80be7-ddaf-4245-9c79-1497a9d4a537	e763994d-5756-4fdb-995a-802296ed99f2	\N	SUBMITTED	\N	2026-12-15 08:06:50.079407+00
f72cddd5-c3cf-4bcb-8593-25ef957839b5	75c80be7-ddaf-4245-9c79-1497a9d4a537	2133001b-ccc0-4d98-be57-ee48528f00fc	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:50.112212+00
a2659a47-68a4-4e91-9149-b6e835eee182	75c80be7-ddaf-4245-9c79-1497a9d4a537	2133001b-ccc0-4d98-be57-ee48528f00fc	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:50.152524+00
367216af-a03a-48ea-a23a-e4629f1a5124	28607649-91e8-46c5-87b4-cfdccf0101ea	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	\N	SUBMITTED	\N	2026-12-15 08:06:50.18149+00
09ef66c0-865f-4f3c-8279-d8852b87d072	28607649-91e8-46c5-87b4-cfdccf0101ea	2133001b-ccc0-4d98-be57-ee48528f00fc	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:50.202988+00
4a50b867-90fc-4780-b67d-3fa9b477e767	28607649-91e8-46c5-87b4-cfdccf0101ea	2133001b-ccc0-4d98-be57-ee48528f00fc	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:50.23974+00
8fae9d70-75e2-4188-90ed-faac2405f8bd	8b9935e8-5ff7-4f52-867d-35cb49ee82df	42be3486-9e99-4794-9f1d-61d8ee66804b	\N	SUBMITTED	\N	2026-12-15 08:06:50.264754+00
200586b5-f093-4ad2-b0ed-646c849e2e66	8b9935e8-5ff7-4f52-867d-35cb49ee82df	2133001b-ccc0-4d98-be57-ee48528f00fc	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:50.284569+00
4d9df616-d6ae-46d7-bab6-90793cfad4aa	8b9935e8-5ff7-4f52-867d-35cb49ee82df	2133001b-ccc0-4d98-be57-ee48528f00fc	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:50.309168+00
6e08bedd-4152-4d45-931e-2e22227efa1b	5965ccf4-41bd-4829-8392-c6cfb4e9139e	c0c0fddf-534e-4a25-9237-1bf97b2091d8	\N	SUBMITTED	\N	2026-12-15 08:06:50.875816+00
a1d9de25-8103-497d-b83f-03799932edfb	5965ccf4-41bd-4829-8392-c6cfb4e9139e	ea300cea-795f-4e38-9c4d-d745777eede6	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:50.898605+00
5171276d-59b9-4f9b-8e0e-177a2b41cdb6	5965ccf4-41bd-4829-8392-c6cfb4e9139e	ea300cea-795f-4e38-9c4d-d745777eede6	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:50.92798+00
696c862b-2dd8-4dc2-8d14-d444384cc326	5c964be6-ba14-4a15-bc33-05c0f1a1c056	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	\N	SUBMITTED	\N	2026-12-15 08:06:50.95584+00
e2855f84-157f-46c4-ae2d-84fb71c38bca	5c964be6-ba14-4a15-bc33-05c0f1a1c056	ea300cea-795f-4e38-9c4d-d745777eede6	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:50.980218+00
8bc1a4c0-c471-4a28-8e6c-15cadc28b64a	5c964be6-ba14-4a15-bc33-05c0f1a1c056	ea300cea-795f-4e38-9c4d-d745777eede6	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:51.019851+00
23759027-b37e-448e-b0d0-d8e22a9135fe	fd4bf3b2-749f-41d5-84ef-03bfd11aed6e	a1c951f1-5f69-4c92-914f-544716bb7db0	\N	SUBMITTED	\N	2026-12-15 08:06:51.048447+00
6a7549e3-f322-4bb8-8372-654f330b3dce	fd4bf3b2-749f-41d5-84ef-03bfd11aed6e	ea300cea-795f-4e38-9c4d-d745777eede6	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:51.081832+00
f3af2dd7-f992-41c1-80cc-135c39df051b	fd4bf3b2-749f-41d5-84ef-03bfd11aed6e	ea300cea-795f-4e38-9c4d-d745777eede6	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:51.11565+00
6464f44f-bebf-4e74-8885-09c450ed18b2	515afa2b-2b76-4238-a8c2-0730562a3754	d342c559-016f-4526-a143-37edf648deb1	\N	SUBMITTED	\N	2026-12-15 08:06:51.822402+00
f39442b8-a475-4278-a081-4c3c0cf86d87	515afa2b-2b76-4238-a8c2-0730562a3754	4a305d5c-a900-42f4-8550-b2dca3605b83	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:51.842708+00
855d5315-1513-4fc6-a0df-a1cfb207d4bb	515afa2b-2b76-4238-a8c2-0730562a3754	4a305d5c-a900-42f4-8550-b2dca3605b83	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:51.884282+00
25b8ce43-b975-4686-b6d9-31bbce079c4f	202a6eb4-bced-4bee-b26a-f35b16305f8f	125b6aff-c5db-4226-9f54-750dfd3811b2	\N	SUBMITTED	\N	2026-12-15 08:06:51.912272+00
e9fcc05d-0d9e-4e86-8cf4-1acaac16eadb	202a6eb4-bced-4bee-b26a-f35b16305f8f	4a305d5c-a900-42f4-8550-b2dca3605b83	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:51.930625+00
f63dd944-781e-4af3-a71a-6426df8dc50a	202a6eb4-bced-4bee-b26a-f35b16305f8f	4a305d5c-a900-42f4-8550-b2dca3605b83	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:51.956591+00
40f4e942-e3e5-43f6-b00d-f71655591809	84eeb78b-a440-40b5-80f9-e31373e966cf	86d6409e-47f9-465b-9b51-c21c3c4be328	\N	SUBMITTED	\N	2026-12-15 08:06:51.976816+00
c913f726-1a17-4c36-a578-b94ed6236cdb	84eeb78b-a440-40b5-80f9-e31373e966cf	4a305d5c-a900-42f4-8550-b2dca3605b83	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:51.994703+00
67daf430-8cf6-452a-b385-8b06de31163f	84eeb78b-a440-40b5-80f9-e31373e966cf	4a305d5c-a900-42f4-8550-b2dca3605b83	UNDER_REVIEW	ACCEPTED	\N	2026-12-15 08:06:52.023136+00
b127e04e-cad3-4a43-88e3-db38ff44a23e	847688fc-002c-49c2-b3db-607a4b0dc105	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	\N	SUBMITTED	\N	2026-12-15 08:06:52.745601+00
bc7018b7-fde8-4bc2-aa54-7bd6bfbaaa33	847688fc-002c-49c2-b3db-607a4b0dc105	00000000-0000-4000-8000-000000000004	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:52.77548+00
a206d09f-db38-4190-a31d-7d3d6d78614c	847688fc-002c-49c2-b3db-607a4b0dc105	00000000-0000-4000-8000-000000000004	UNDER_REVIEW	INTERVIEW	\N	2026-12-15 08:06:52.826479+00
d0a55817-5fc6-4e56-adec-c1a2cfa6707e	a6d89289-9504-4821-9fd9-59b049777efe	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	\N	SUBMITTED	\N	2026-12-15 08:06:52.850963+00
dcd0ba37-6c88-471f-880c-9338d6f33a98	70ff6c67-a039-4fd4-80cb-5e7601a84b39	1f30549f-954c-4aa4-b363-8c80d7b07797	\N	SUBMITTED	\N	2026-12-15 08:06:52.868909+00
cd426488-80ca-4dd3-9ee9-70df03392a77	70ff6c67-a039-4fd4-80cb-5e7601a84b39	00000000-0000-4000-8000-000000000004	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:52.893704+00
53866704-ef57-4d6b-8b86-b601aa79564e	fe31ea53-0c35-4087-beed-f1b4d631851b	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	\N	SUBMITTED	\N	2026-12-15 08:06:53.038839+00
4909ecd4-b7c7-422b-a732-09594ad925c8	cdaf67bf-81f8-43ef-8ad0-7205532d936f	1f30549f-954c-4aa4-b363-8c80d7b07797	\N	SUBMITTED	\N	2026-12-15 08:06:53.061675+00
0118dc73-48af-433a-9dc6-6c3d4108cee3	66f23018-6eea-4e3e-896c-19624d90ed66	349b9003-34d5-467d-bec6-5d8956f9784f	\N	SUBMITTED	\N	2026-12-15 08:06:53.21201+00
660f63b9-79e0-4da5-9510-6831fc78876f	66f23018-6eea-4e3e-896c-19624d90ed66	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:53.232025+00
e4bd80ba-ddc7-43f8-881b-20c3aa81a008	66f23018-6eea-4e3e-896c-19624d90ed66	37911fdd-86e9-49ae-91af-0327a50269c2	UNDER_REVIEW	INTERVIEW	\N	2026-12-15 08:06:53.259592+00
fc985bb8-0cd3-4d90-800a-345cabef3750	77ba0b6a-a516-45bf-847c-260fbe3cd595	795646db-0dd3-4dc3-a14f-c188d998884d	\N	SUBMITTED	\N	2026-12-15 08:06:53.283429+00
356b819e-73bf-42eb-af48-8c1498d12394	bd87f1ce-62a6-477c-86fc-4f018df1725e	54fc58bc-af4e-4788-b084-b9c59bf23d90	\N	SUBMITTED	\N	2026-12-15 08:06:53.475324+00
5f59ccc9-391b-4e64-8dd0-52d15336ec45	bd87f1ce-62a6-477c-86fc-4f018df1725e	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED	UNDER_REVIEW	\N	2026-12-15 08:06:53.514846+00
e10b4e61-f5c0-41f1-96fb-49cf8a59f518	e260bb7e-80ee-46a4-857c-59d42932cbf5	2670a34f-b4a9-453f-b724-744ace4617c7	\N	SUBMITTED	\N	2026-12-15 08:06:53.56216+00
\.


--
-- Data for Name: applications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.applications (id, project_id, applicant_user_id, status, created_at, updated_at, withdrawn_at) FROM stdin;
ebad1842-b0f7-4955-919d-4078bead71d3	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000005	ACCEPTED	2026-12-15 08:06:41.243308+00	2026-12-15 08:06:41.314689+00	\N
a5be160b-be59-4089-8646-01803666635e	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000006	ACCEPTED	2026-12-15 08:06:41.339009+00	2026-12-15 08:06:41.403946+00	\N
84eeb78b-a440-40b5-80f9-e31373e966cf	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	86d6409e-47f9-465b-9b51-c21c3c4be328	ACCEPTED	2026-12-15 08:06:51.971984+00	2026-12-15 08:06:52.01918+00	\N
b8e31e80-b797-4c36-a234-79ced1ef4764	f1dce056-f4c3-44b0-ac82-91784fa89908	54fc58bc-af4e-4788-b084-b9c59bf23d90	ACCEPTED	2026-12-15 08:06:41.443036+00	2026-12-15 08:06:41.514175+00	\N
d13e72c9-d0b0-4688-800b-42156a0da8b8	30fd31fa-8b0a-4461-92b2-4b2612ee4452	9648bad2-83fa-4ed7-a29c-adc31aa24b82	ACCEPTED	2026-12-15 08:06:43.196146+00	2026-12-15 08:06:43.263139+00	\N
03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	77fb863f-2546-475a-8c39-e836b7f33eb9	ACCEPTED	2026-12-15 08:06:43.29941+00	2026-12-15 08:06:43.366317+00	\N
847688fc-002c-49c2-b3db-607a4b0dc105	7b701634-f829-4c52-b43d-f4379ee6054a	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	INTERVIEW	2026-12-15 08:06:52.736165+00	2026-12-15 08:06:52.819554+00	\N
90527d88-746c-4c5b-8122-2894654aefcf	30fd31fa-8b0a-4461-92b2-4b2612ee4452	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	ACCEPTED	2026-12-15 08:06:43.436543+00	2026-12-15 08:06:43.502469+00	\N
a6d89289-9504-4821-9fd9-59b049777efe	7b701634-f829-4c52-b43d-f4379ee6054a	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	SUBMITTED	2026-12-15 08:06:52.846987+00	2026-12-15 08:06:52.846987+00	\N
081cd042-1ec3-450f-a475-5067199f497b	db9805af-530d-4b40-9526-ac6babf1445e	349b9003-34d5-467d-bec6-5d8956f9784f	ACCEPTED	2026-12-15 08:06:44.955032+00	2026-12-15 08:06:45.007838+00	\N
3b856523-5480-4239-a66f-6a410e7e1c52	db9805af-530d-4b40-9526-ac6babf1445e	795646db-0dd3-4dc3-a14f-c188d998884d	ACCEPTED	2026-12-15 08:06:45.037897+00	2026-12-15 08:06:45.088791+00	\N
70ff6c67-a039-4fd4-80cb-5e7601a84b39	7b701634-f829-4c52-b43d-f4379ee6054a	1f30549f-954c-4aa4-b363-8c80d7b07797	UNDER_REVIEW	2026-12-15 08:06:52.864624+00	2026-12-15 08:06:52.886378+00	\N
73166021-981b-47aa-90cf-c45445512d08	db9805af-530d-4b40-9526-ac6babf1445e	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	ACCEPTED	2026-12-15 08:06:45.11161+00	2026-12-15 08:06:45.169814+00	\N
fe31ea53-0c35-4087-beed-f1b4d631851b	a7793143-edfa-4521-a119-70b84517b5ab	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	SUBMITTED	2026-12-15 08:06:53.03388+00	2026-12-15 08:06:53.03388+00	\N
0f1589db-3488-468a-b42f-6d9e44a65ec5	4dee81bf-a8de-4094-81d6-74c0c8100443	3593bbad-3412-468c-8bb9-f0883f983215	ACCEPTED	2026-12-15 08:06:47.069284+00	2026-12-15 08:06:47.166274+00	\N
cdaf67bf-81f8-43ef-8ad0-7205532d936f	a7793143-edfa-4521-a119-70b84517b5ab	1f30549f-954c-4aa4-b363-8c80d7b07797	SUBMITTED	2026-12-15 08:06:53.055416+00	2026-12-15 08:06:53.055416+00	\N
1efd572f-7a43-4fdf-bd77-c253a6b4d981	4dee81bf-a8de-4094-81d6-74c0c8100443	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	ACCEPTED	2026-12-15 08:06:47.204418+00	2026-12-15 08:06:47.263754+00	\N
6770c364-709f-4bd7-a0af-ab0ce6285b80	4dee81bf-a8de-4094-81d6-74c0c8100443	2670a34f-b4a9-453f-b724-744ace4617c7	ACCEPTED	2026-12-15 08:06:47.296537+00	2026-12-15 08:06:47.35674+00	\N
d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d	3d20c58f-e52f-45af-af34-4d3e43a152b4	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	ACCEPTED	2026-12-15 08:06:49.021997+00	2026-12-15 08:06:49.085212+00	\N
66f23018-6eea-4e3e-896c-19624d90ed66	974cfab8-d67f-4a26-b8f0-f18d798687a8	349b9003-34d5-467d-bec6-5d8956f9784f	INTERVIEW	2026-12-15 08:06:53.206226+00	2026-12-15 08:06:53.253561+00	\N
16f0cef4-1734-4564-b339-3dac09f02119	3d20c58f-e52f-45af-af34-4d3e43a152b4	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	ACCEPTED	2026-12-15 08:06:49.113951+00	2026-12-15 08:06:49.181045+00	\N
77ba0b6a-a516-45bf-847c-260fbe3cd595	974cfab8-d67f-4a26-b8f0-f18d798687a8	795646db-0dd3-4dc3-a14f-c188d998884d	SUBMITTED	2026-12-15 08:06:53.277939+00	2026-12-15 08:06:53.277939+00	\N
f817ac81-49bb-449c-8a56-2b78ec0ef36e	3d20c58f-e52f-45af-af34-4d3e43a152b4	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	ACCEPTED	2026-12-15 08:06:49.221568+00	2026-12-15 08:06:49.301837+00	\N
75c80be7-ddaf-4245-9c79-1497a9d4a537	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	e763994d-5756-4fdb-995a-802296ed99f2	ACCEPTED	2026-12-15 08:06:50.068704+00	2026-12-15 08:06:50.149058+00	\N
bd87f1ce-62a6-477c-86fc-4f018df1725e	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	54fc58bc-af4e-4788-b084-b9c59bf23d90	UNDER_REVIEW	2026-12-15 08:06:53.460937+00	2026-12-15 08:06:53.506579+00	\N
28607649-91e8-46c5-87b4-cfdccf0101ea	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	ACCEPTED	2026-12-15 08:06:50.172839+00	2026-12-15 08:06:50.23655+00	\N
e260bb7e-80ee-46a4-857c-59d42932cbf5	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	2670a34f-b4a9-453f-b724-744ace4617c7	SUBMITTED	2026-12-15 08:06:53.552548+00	2026-12-15 08:06:53.552548+00	\N
8b9935e8-5ff7-4f52-867d-35cb49ee82df	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	42be3486-9e99-4794-9f1d-61d8ee66804b	ACCEPTED	2026-12-15 08:06:50.261207+00	2026-12-15 08:06:50.304656+00	\N
5965ccf4-41bd-4829-8392-c6cfb4e9139e	40c50d02-5834-47d3-aa66-3a965efeab36	c0c0fddf-534e-4a25-9237-1bf97b2091d8	ACCEPTED	2026-12-15 08:06:50.869799+00	2026-12-15 08:06:50.922029+00	\N
5c964be6-ba14-4a15-bc33-05c0f1a1c056	40c50d02-5834-47d3-aa66-3a965efeab36	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	ACCEPTED	2026-12-15 08:06:50.952292+00	2026-12-15 08:06:51.014167+00	\N
fd4bf3b2-749f-41d5-84ef-03bfd11aed6e	40c50d02-5834-47d3-aa66-3a965efeab36	a1c951f1-5f69-4c92-914f-544716bb7db0	ACCEPTED	2026-12-15 08:06:51.043473+00	2026-12-15 08:06:51.109292+00	\N
515afa2b-2b76-4238-a8c2-0730562a3754	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	d342c559-016f-4526-a143-37edf648deb1	ACCEPTED	2026-12-15 08:06:51.818366+00	2026-12-15 08:06:51.869935+00	\N
202a6eb4-bced-4bee-b26a-f35b16305f8f	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	125b6aff-c5db-4226-9f54-750dfd3811b2	ACCEPTED	2026-12-15 08:06:51.90844+00	2026-12-15 08:06:51.95267+00	\N
\.


--
-- Data for Name: auth_audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_audit_logs (id, actor_id, actor_role, action, entity_type, ip_address, created_at) FROM stdin;
720e9a90-d7f5-4c59-bc50-01e71f487ad4	00000000-0000-4000-8000-000000000001	SYSTEM_ADMIN	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:33.970117+00
967c39a9-14d6-4edc-a2d0-0ef31c135bc4	00000000-0000-4000-8000-000000000002	LAB_ADMIN	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:34.097839+00
4fb8708e-845b-4465-89ce-e9e9f1684492	00000000-0000-4000-8000-000000000003	ENTERPRISE	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:34.271252+00
c293c117-c39f-4085-aeed-d009e48f077e	00000000-0000-4000-8000-000000000008	ENTERPRISE	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:34.412307+00
21400815-8943-4c75-b064-bda94b3f1431	00000000-0000-4000-8000-000000000004	MENTOR	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:34.534083+00
918f07e5-71d4-4bac-8715-5beb3a435f53	00000000-0000-4000-8000-000000000005	TALENT_LEADER	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:34.649382+00
6fd65fba-eda4-4f7e-af82-3d1337fb228f	00000000-0000-4000-8000-000000000006	TALENT	USER_LOGIN	USER	172.19.0.1	2026-12-15 08:06:34.756553+00
5bb75086-4b0a-497c-95bf-81e9ed7157bf	c292e95f-7695-41cc-8d6c-0124e6b66ee8	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:34.957154+00
e8609af5-eec4-48d8-a8f8-e54c24178d61	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.093243+00
291b5d6c-e8a3-4f23-b1a2-215367613c3b	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.23532+00
39d70c3a-6e86-43ad-a933-99a6b0a52855	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.416426+00
ca30c449-489a-4325-b3f7-60de40c1a619	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.558425+00
ac7a1ce5-ca07-45d5-b187-76f8165afd91	286942d5-254f-47f0-9e55-b13142c01b4a	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.689617+00
0cbf1bd5-9a4a-4e23-a1ec-61d22387b5dc	879c1d32-f88f-4c58-87d5-2d21af1a2770	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.821612+00
0938482c-2239-4d78-af7a-0467b55101e3	b548b0a2-064b-4ddf-adce-86ae0e2d59b3	ENTERPRISE	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:35.956059+00
12251bab-3edf-4cb8-8e9f-1de55c0f5b1e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.086088+00
3a3332da-3253-433d-ac7c-953e10243009	4a305d5c-a900-42f4-8550-b2dca3605b83	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.204766+00
1be586f3-3819-4423-b2b5-9d9acc3b4f85	37911fdd-86e9-49ae-91af-0327a50269c2	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.349703+00
57dcc2ed-a68b-4b82-b9d8-87a9e07aab7b	321d6433-e607-4667-a5f6-efc2883b4972	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.502627+00
d8ca7ebb-99a4-4cdd-a8ef-d93648ee8c58	82e011a4-1303-4875-b474-9b0c4c055b72	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.62486+00
10fe955b-aba1-46b1-9cc5-a0fa0467a7b8	2133001b-ccc0-4d98-be57-ee48528f00fc	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.817468+00
9025e209-0446-4884-ae2a-cc64b5e69927	ea300cea-795f-4e38-9c4d-d745777eede6	MENTOR	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:36.929489+00
6591c776-8c53-43b5-bf4a-1359979c08fa	54fc58bc-af4e-4788-b084-b9c59bf23d90	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.100483+00
defb81ab-cee1-43c9-8f42-96510a209b86	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.248454+00
44835dfd-2787-48c4-af7c-248e85adc502	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	TALENT_LEADER	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.38933+00
72824453-4633-430f-a174-d0b9ab5ae84b	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.533453+00
1dca41db-0c11-4f77-856e-42dc16192778	9648bad2-83fa-4ed7-a29c-adc31aa24b82	TALENT_LEADER	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.702593+00
d10f991c-22a6-4177-9157-b8962a8b0b5d	77fb863f-2546-475a-8c39-e836b7f33eb9	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.835899+00
e7131a2e-f705-4f3e-b83a-a29c02ce854f	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:37.982026+00
570ce75e-349e-4459-a128-a9d94e8f7362	349b9003-34d5-467d-bec6-5d8956f9784f	TALENT_LEADER	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:38.156059+00
e0fb3b00-7c39-4a4d-b7de-640b0dee0808	795646db-0dd3-4dc3-a14f-c188d998884d	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:38.351679+00
3ca805b5-67e4-44fb-8865-27c631928c3c	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:38.551189+00
44e12896-7ff5-418c-9951-49ff27ed066c	3593bbad-3412-468c-8bb9-f0883f983215	TALENT_LEADER	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:38.753749+00
5032b6d7-eb57-46f4-8aa8-f0ab1e4869de	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:38.943326+00
c5e52350-15c5-4a7c-9587-6a5250ad052f	2670a34f-b4a9-453f-b724-744ace4617c7	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:39.095909+00
e2f5c581-6385-406b-8633-076846e61520	e763994d-5756-4fdb-995a-802296ed99f2	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:39.272789+00
6e01b8ea-4165-473a-82a2-c52ffd467e27	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:39.520358+00
768db2f7-ac97-4171-a233-6f5db0834ee6	42be3486-9e99-4794-9f1d-61d8ee66804b	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:39.817377+00
005acad0-55d0-4889-8a96-be7cfa069e62	c0c0fddf-534e-4a25-9237-1bf97b2091d8	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:39.980768+00
4b0db753-085e-463a-bc37-17e4c322abd8	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:40.115773+00
668c4707-5e73-46c6-82b3-dfaa7c27b37b	a1c951f1-5f69-4c92-914f-544716bb7db0	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:40.270947+00
66187e07-b1da-4db2-a673-f56705255a39	d342c559-016f-4526-a143-37edf648deb1	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:40.468875+00
80321a5b-510c-4e32-8141-f54955f2b831	125b6aff-c5db-4226-9f54-750dfd3811b2	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:40.622834+00
46af7445-a0c5-4a8d-bfab-97eb0ce559c6	86d6409e-47f9-465b-9b51-c21c3c4be328	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:40.874405+00
77b83029-312c-4a7c-a0ab-d38ab7575d51	1f30549f-954c-4aa4-b363-8c80d7b07797	TALENT	USER_REGISTER	USER	172.19.0.1	2026-12-15 08:06:41.010971+00
\.


--
-- Data for Name: contributions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contributions (id, project_id, team_id, user_id, recorded_by, period_start, period_end, description, created_at) FROM stdin;
279f3851-0e04-4a7f-988d-6d6ca8ac6f58	f1dce056-f4c3-44b0-ac82-91784fa89908	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000005	00000000-0000-4000-8000-000000000004	2026-11-01	2026-11-30	Điều phối nhóm, thiết kế kiến trúc và kiểm duyệt toàn bộ PR cho Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH).	2026-12-15 08:06:42.52647+00
c1768f4d-3ecd-45fb-9e8e-fb7987931fe6	30fd31fa-8b0a-4461-92b2-4b2612ee4452	97f2c1f4-0f75-42cc-8171-10e528330ffc	9648bad2-83fa-4ed7-a29c-adc31aa24b82	37911fdd-86e9-49ae-91af-0327a50269c2	2026-11-01	2026-11-30	Điều phối nhóm, thiết kế kiến trúc và kiểm duyệt toàn bộ PR cho Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare.	2026-12-15 08:06:44.374899+00
f1108acd-7750-44da-aac3-77990926282e	db9805af-530d-4b40-9526-ac6babf1445e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	349b9003-34d5-467d-bec6-5d8956f9784f	321d6433-e607-4667-a5f6-efc2883b4972	2026-11-01	2026-11-30	Điều phối nhóm, thiết kế kiến trúc và kiểm duyệt toàn bộ PR cho Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS).	2026-12-15 08:06:46.184229+00
821c6800-1a21-4d52-bb8c-adb079298a83	4dee81bf-a8de-4094-81d6-74c0c8100443	4f101ce9-4356-4eda-940e-8b79017a25a0	3593bbad-3412-468c-8bb9-f0883f983215	82e011a4-1303-4875-b474-9b0c4c055b72	2026-11-01	2026-11-30	Điều phối nhóm, thiết kế kiến trúc và kiểm duyệt toàn bộ PR cho Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS.	2026-12-15 08:06:48.331982+00
\.


--
-- Data for Name: disbursement_allocations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.disbursement_allocations (id, project_id, milestone_id, recipient_role, percentage, amount, remainder_absorbed, currency, status, disbursed_at) FROM stdin;
a31bb93e-3f3f-4672-aa78-ae1f6c35709b	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	LAB_FUND	10	3000000	0	VND	COMPLETED	2026-12-15 08:06:42.718016+00
05058c1a-f600-4b07-8f57-7e04d8b771b3	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	MENTOR	20	6000000	0	VND	COMPLETED	2026-12-15 08:06:42.718449+00
27e09c64-8c9c-427c-b455-fc02735210a5	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	TEAM_LEADER	70	21000000	0	VND	COMPLETED	2026-12-15 08:06:42.718874+00
94bbfc4e-a9a5-4350-8780-a7ce0a1d24f1	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	TEAM_LEADER	70	21000000	0	VND	COMPLETED	2026-12-15 08:06:42.912283+00
86100e43-f529-4331-83f1-af37b7762d64	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	MENTOR	20	6000000	0	VND	COMPLETED	2026-12-15 08:06:42.912589+00
09f04b2b-7886-4fd0-a00b-c92a608fb40d	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	LAB_FUND	10	3000000	0	VND	COMPLETED	2026-12-15 08:06:42.913485+00
77d8eb8d-e355-437d-b4d0-97f4e6420d7d	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	TEAM_LEADER	70	18900000	0	VND	COMPLETED	2026-12-15 08:06:44.513601+00
b31a55fd-1d96-4b89-9e6a-e8d4fbcbc508	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	MENTOR	20	5400000	0	VND	COMPLETED	2026-12-15 08:06:44.513926+00
4b2af9fa-e7a8-48cc-8674-db8919f2d47b	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	LAB_FUND	10	2700000	0	VND	COMPLETED	2026-12-15 08:06:44.514711+00
2d462c0d-e3ae-4283-9866-292e6f748ee8	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	TEAM_LEADER	70	18900000	0	VND	COMPLETED	2026-12-15 08:06:44.666752+00
c79f71f0-d852-40c6-b207-6a61d274055c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	MENTOR	20	5400000	0	VND	COMPLETED	2026-12-15 08:06:44.667157+00
5904b90e-d4ac-41c6-a6e4-b10405181b79	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	LAB_FUND	10	2700000	0	VND	COMPLETED	2026-12-15 08:06:44.667618+00
1675e30f-62de-49a2-8951-a9869ee49290	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	MENTOR	20	5200000	0	VND	COMPLETED	2026-12-15 08:06:46.359978+00
523ab38e-4a7d-400e-a227-602a8fd5e591	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	TEAM_LEADER	70	18200000	0	VND	COMPLETED	2026-12-15 08:06:46.364205+00
7495652e-3e89-4a7f-a486-83a70ee7a63c	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	LAB_FUND	10	2600000	0	VND	COMPLETED	2026-12-15 08:06:46.36474+00
77598450-467e-4d66-9cf2-5b963e06c597	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	MENTOR	20	5200000	0	VND	COMPLETED	2026-12-15 08:06:46.732373+00
94576549-50b9-4321-9eb7-f9c0cddf57fa	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	TEAM_LEADER	70	18200000	0	VND	COMPLETED	2026-12-15 08:06:46.732777+00
63508f6f-9249-4d59-8f75-26cd31c90284	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	LAB_FUND	10	2600000	0	VND	COMPLETED	2026-12-15 08:06:46.733081+00
6ee3f7b6-c692-4890-a222-86961184bcbb	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	LAB_FUND	10	2500000	0	VND	COMPLETED	2026-12-15 08:06:48.552868+00
2dfac2d0-99af-41dc-a785-20d5463a48ca	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	TEAM_LEADER	70	17500000	0	VND	COMPLETED	2026-12-15 08:06:48.552264+00
0431a019-27f2-4e46-9e9c-598a0420292e	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	MENTOR	20	5000000	0	VND	COMPLETED	2026-12-15 08:06:48.553273+00
e048dc25-0888-4c5b-a73c-7f720e877d55	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	TEAM_LEADER	70	17500000	0	VND	COMPLETED	2026-12-15 08:06:48.727345+00
f0d3fe60-9e94-49c3-ba50-abaef7fd81a8	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	MENTOR	20	5000000	0	VND	COMPLETED	2026-12-15 08:06:48.727607+00
42cccefb-ba79-49e3-88ac-0362a33ead6a	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	LAB_FUND	10	2500000	0	VND	COMPLETED	2026-12-15 08:06:48.728367+00
\.


--
-- Data for Name: disbursement_payout_orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.disbursement_payout_orders (id, project_id, milestone_id, recipient_role, amount, currency, status, bank_transfer_ref, note, executed_by, executed_at) FROM stdin;
940bccfc-6406-447c-896c-b2c946465879	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	TEAM_LEADER	21000000	VND	PAID_OUT	UTH-VCB-SMARTPORT-M1-TEAM70	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.815036+00
ee946990-cc10-4038-8c5a-61c91cd5b059	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	MENTOR	6000000	VND	PAID_OUT	UTH-VCB-SMARTPORT-M1-MENTOR20	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.815036+00
03beef2f-d2d7-476d-a595-8ddaab1fe883	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	LAB_FUND	3000000	VND	PAID_OUT	UTH-VCB-SMARTPORT-M1-LAB10	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.815036+00
468db837-2e80-4b00-a193-ee803e95a828	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	TEAM_LEADER	21000000	VND	PAID_OUT	UTH-VCB-SMARTPORT-M2-TEAM70	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.991044+00
f1ffcf42-ba8a-40b1-9d25-b405feb4ab53	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	MENTOR	6000000	VND	PAID_OUT	UTH-VCB-SMARTPORT-M2-MENTOR20	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.991044+00
43758f0a-9d41-4408-bdb4-77b593511c31	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	LAB_FUND	3000000	VND	PAID_OUT	UTH-VCB-SMARTPORT-M2-LAB10	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.991044+00
f38378ab-6def-4825-b2a7-b87476a6978c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	TEAM_LEADER	18900000	VND	PAID_OUT	UTH-VCB-SAIGONCARE-M1-TEAM70	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.579206+00
5cad4cc8-5508-4a81-8482-cd527698e754	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	MENTOR	5400000	VND	PAID_OUT	UTH-VCB-SAIGONCARE-M1-MENTOR20	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.579206+00
0de8b8b2-0452-4edc-95e7-b19f1c41b2dc	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	LAB_FUND	2700000	VND	PAID_OUT	UTH-VCB-SAIGONCARE-M1-LAB10	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.579206+00
bcdcf9dd-3de1-4053-a2a3-c4080f8fd5c0	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	TEAM_LEADER	18900000	VND	PAID_OUT	UTH-VCB-SAIGONCARE-M2-TEAM70	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.730342+00
18b18a52-dc9c-40d0-9177-6287b8af3ab5	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	MENTOR	5400000	VND	PAID_OUT	UTH-VCB-SAIGONCARE-M2-MENTOR20	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.730342+00
9f5179f0-28d7-427f-a41b-65428948575e	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	LAB_FUND	2700000	VND	PAID_OUT	UTH-VCB-SAIGONCARE-M2-LAB10	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.730342+00
620657e1-20c9-4658-b7b7-6c3c3304611a	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	TEAM_LEADER	18200000	VND	PAID_OUT	UTH-VCB-SMARTWMS-M1-TEAM70	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.523951+00
4fd41164-2526-49cb-9456-7d9cc9a380c7	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	MENTOR	5200000	VND	PAID_OUT	UTH-VCB-SMARTWMS-M1-MENTOR20	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.523951+00
120d7bba-e087-46d6-9059-972717f00843	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	LAB_FUND	2600000	VND	PAID_OUT	UTH-VCB-SMARTWMS-M1-LAB10	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.523951+00
655910af-a7f9-42cf-bc17-18139c070290	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	TEAM_LEADER	18200000	VND	PAID_OUT	UTH-VCB-SMARTWMS-M2-TEAM70	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.814255+00
676ab559-0dda-42ce-abf7-983421e24141	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	MENTOR	5200000	VND	PAID_OUT	UTH-VCB-SMARTWMS-M2-MENTOR20	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.814255+00
4d45e91b-125c-47a2-b9ec-424d1579a417	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	LAB_FUND	2600000	VND	PAID_OUT	UTH-VCB-SMARTWMS-M2-LAB10	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.814255+00
6c7ad29b-44f9-40fa-bf54-40fd1fb83e79	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	TEAM_LEADER	17500000	VND	PAID_OUT	UTH-VCB-VIETLEARN-M1-TEAM70	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.612745+00
611ec8a8-0dfb-4f7b-99af-67e6bafcbdbe	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	MENTOR	5000000	VND	PAID_OUT	UTH-VCB-VIETLEARN-M1-MENTOR20	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.612745+00
bf5ed295-4c1e-4294-814d-40ba818f116c	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	LAB_FUND	2500000	VND	PAID_OUT	UTH-VCB-VIETLEARN-M1-LAB10	Hoàn tất chuyển khoản đợt 1 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.612745+00
80da752c-42b7-4e29-b034-af5994463930	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	TEAM_LEADER	17500000	VND	PAID_OUT	UTH-VCB-VIETLEARN-M2-TEAM70	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.795432+00
5ca6cafc-6ca2-4edd-b657-f4ee9af9b215	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	MENTOR	5000000	VND	PAID_OUT	UTH-VCB-VIETLEARN-M2-MENTOR20	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.795432+00
cf3cf0d0-9691-4fb1-85f9-bf6bf4c52545	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	LAB_FUND	2500000	VND	PAID_OUT	UTH-VCB-VIETLEARN-M2-LAB10	Hoàn tất chuyển khoản đợt 2 cho Team, Mentor và Quỹ Lab.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.795432+00
\.


--
-- Data for Name: enterprise_profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.enterprise_profiles (id, owner_user_id, company_name, tax_code, industry, address, website, description, representative_name, contact_email, contact_phone, verification_status, verified_by, verified_at, verification_note, created_at, updated_at) FROM stdin;
1efb770d-d7f4-4259-bc09-f3646b3340c8	00000000-0000-4000-8000-000000000003	Công ty CP Công nghệ Cảng & Logistics Sài Gòn (SGP Tech)	0314567891	Cảng biển Thông minh & Logistics	02 Võ Oanh, Phường 25, Quận Bình Thạnh, TP.HCM	https://sgptech.vn	Đối tác chiến lược của ĐH GTVT TP.HCM (UTH) trong chuyển đổi số khai thác cảng container và vận tải đa phương thức.	Nguyễn Thành Đạt	enterprise@company.vn	0908123456	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:34.802+00	Đã đối chiếu ĐKKD và mã số thuế hợp lệ trên Cổng thông tin quốc gia.	2026-12-15 08:06:34.780925+00	2026-12-15 08:06:34.80519+00
32c20762-c25f-432b-89ff-992c6bfefcb4	00000000-0000-4000-8000-000000000008	Công ty TNHH Giải pháp Giao thông Thông minh Việt Nam (VietITS)	0316789012	Giao thông Thông minh (ITS) & IoT	Tầng 12, Tòa nhà Viettel Complex, Quận 10, TP.HCM	https://vietits.vn	Chuyên phát triển hệ thống giám sát hành trình GPS, xe buýt điện thông minh và điều hành giao thông đô thị.	Lê Minh Khôi	enterprise2@company.vn	0909234567	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:34.841+00	Doanh nghiệp đối tác ký MOU năm học 2026-2027 với UTH.	2026-12-15 08:06:34.826147+00	2026-12-15 08:06:34.84367+00
7c016ee1-4dbc-493a-9183-532eaa5d450b	c292e95f-7695-41cc-8d6c-0124e6b66ee8	Công ty CP Công nghệ Tài chính Bến Thành (BenThanh FinTech)	0318901234	FinTech & Kế toán Doanh nghiệp	68 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM	https://benthanhfintech.vn	Giải pháp đối soát hóa đơn điện tử, quản trị dòng tiền và cổng thanh toán cho SME.	Trần Thảo Vy	partner.fintech@benthanhcorp.vn	0912345678	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:34.985+00	Đã xác thực hồ sơ pháp lý Công ty CP Công nghệ Tài chính Bến Thành (BenThanh FinTech).	2026-12-15 08:06:34.973041+00	2026-12-15 08:06:34.986791+00
60c8626c-4750-41cb-8b0b-d66a78480de3	6c17049e-2284-453a-8d2f-88a344d9b8c8	Công ty TNHH Y tế Số Sài Gòn Care (SaigonCare HealthTech)	0317711223	HealthTech & Hồ sơ Y tế Điện tử	215 Điện Biên Phủ, Quận 3, TP.HCM	https://saigoncare.vn	Xây dựng hệ thống đặt lịch khám, quản lý bệnh án điện tử và nhà thuốc liên thông.	BS. Nguyễn Minh Tâm	partner.medtech@saigoncare.vn	0903456789	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:35.12+00	Đã xác thực hồ sơ pháp lý Công ty TNHH Y tế Số Sài Gòn Care (SaigonCare HealthTech).	2026-12-15 08:06:35.107666+00	2026-12-15 08:06:35.122035+00
009afb9a-ce6f-4830-be10-e5aa819f852a	af388d18-fe06-4313-a804-a077e4aab2dd	Công ty CP Kho vận Thông minh Cát Lái (CatLai SmartWMS)	0315544332	Logistics & Quản lý Kho bãi (WMS)	Nguyễn Thị Định, Phường Cát Lái, TP. Thủ Đức, TP.HCM	https://catlaismart.vn	Tự động hóa kho ngoại quan, định tuyến xe nâng và truy xuất mã vạch container.	Lê Hoàng Phúc	partner.logistics@catlaismart.vn	0907654321	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:35.276+00	Đã xác thực hồ sơ pháp lý Công ty CP Kho vận Thông minh Cát Lái (CatLai SmartWMS).	2026-12-15 08:06:35.258115+00	2026-12-15 08:06:35.279499+00
ee2b7e44-5639-4c4e-bc20-20df74ec3bde	f63e47d9-5d14-4c45-b520-e6d08c11385d	Công ty CP Giáo dục Công nghệ VietLearn (VietLearn EdTech)	0316622889	EdTech & Đào tạo Trực tuyến	Tầng 8, Tòa nhà E.Town Central, Quận 4, TP.HCM	https://vietlearn.vn	Nền tảng LMS chấm bài tự động, ngân hàng đề thi thích ứng và chứng chỉ số.	Phạm Quỳnh Như	partner.edtech@vietlearn.vn	0918877665	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:35.445+00	Đã xác thực hồ sơ pháp lý Công ty CP Giáo dục Công nghệ VietLearn (VietLearn EdTech).	2026-12-15 08:06:35.433453+00	2026-12-15 08:06:35.447079+00
1247ada0-e1a9-4424-8d1b-91296b265f5d	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	Công ty CP Năng lượng Mặt trời Mekong (SolarMekong IoT)	0314499001	Năng lượng Tái tạo & SCADA IoT	123 Cộng Hòa, Quận Tân Bình, TP.HCM	https://solarmekong.vn	Giám sát sản lượng điện mặt trời áp mái, cảnh báo lỗi inverter và bảo trì dự báo.	Đặng Quốc Bảo	partner.energy@solarmekong.vn	0989112233	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:35.585+00	Đã xác thực hồ sơ pháp lý Công ty CP Năng lượng Mặt trời Mekong (SolarMekong IoT).	2026-12-15 08:06:35.573973+00	2026-12-15 08:06:35.586887+00
048b7fb3-bafb-4d31-a1e7-3d8d2e8d85f9	286942d5-254f-47f0-9e55-b13142c01b4a	Công ty TNHH Bán lẻ Đa kênh OmniPlus (OmniPlus Commerce)	0318123998	Thương mại Điện tử & Omnichannel POS	456 Phan Xích Long, Quận Phú Nhuận, TP.HCM	https://omniplus.vn	Đồng bộ tồn kho đa sàn TMĐT, hệ thống khách hàng thân thiết và POS chuỗi cửa hàng.	Võ Thị Thu Trang	partner.retail@omniplus.vn	0932112244	VERIFIED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:35.717+00	Đã xác thực hồ sơ pháp lý Công ty TNHH Bán lẻ Đa kênh OmniPlus (OmniPlus Commerce).	2026-12-15 08:06:35.704653+00	2026-12-15 08:06:35.718551+00
80a0c81e-cb16-45fb-8acc-370958be1418	879c1d32-f88f-4c58-87d5-2d21af1a2770	Công ty TNHH AI Nông nghiệp Xanh (GreenAgri AI)	0319998877	AgriTech & Trí tuệ Nhân tạo	Khu Công nghệ Cao, TP. Thủ Đức, TP.HCM	https://greenagri.vn	Ứng dụng thị giác máy tính và cảm biến IoT giám sát nông trại thông minh.	Phạm Hoàng Sơn	partner.pending@greenagri.vn	0938765432	PENDING_VERIFICATION	\N	\N	\N	2026-12-15 08:06:35.83824+00	2026-12-15 08:06:35.83824+00
e492a8ad-41a1-4692-92b9-d688c1a67ecf	b548b0a2-064b-4ddf-adce-86ae0e2d59b3	Công ty TNHH Drone Kiểm định Hạ tầng UrbanSky	0319887766	UAV & Kiểm định Cầu đường	Khu Đô thị Sala, TP. Thủ Đức, TP.HCM	https://urbansky.vn	Phân tích ảnh chụp UAV phát hiện vết nứt cầu đường và công trình giao thông.	Ngô Tấn Tài	partner.pending2@urbansky.vn	0944556677	PENDING_VERIFICATION	\N	\N	\N	2026-12-15 08:06:35.972832+00	2026-12-15 08:06:35.972832+00
\.


--
-- Data for Name: file_access_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.file_access_history (id, file_id, actor_user_id, action, created_at) FROM stdin;
\.


--
-- Data for Name: file_assets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.file_assets (id, owner_user_id, category, file_name, mime_type, size_bytes, task_id, report_id, project_id, team_id, cloudinary_public_id, resource_type, format, status, created_at, uploaded_at) FROM stdin;
\.


--
-- Data for Name: financial_dispute_tickets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.financial_dispute_tickets (id, code, project_id, milestone_id, raised_by_user_id, raised_by_role, reason, evidence_url, status, resolution_note, resolved_by, resolved_at, created_at) FROM stdin;
\.


--
-- Data for Name: ledger_entries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ledger_entries (id, project_id, milestone_id, order_code, entry_type, direction, amount, currency, beneficiary_role, description, created_by, created_at) FROM stdin;
c4f86386-c499-40fa-a12f-2ddb592b0a0b	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	900001	ESCROW_DEPOSIT	CREDIT	30000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900001, Order #900001).	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.649278+00
7418fe09-8c4e-419f-a2b4-73438a7ac633	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	900001	SPLIT_TEAM_70	DEBIT	21000000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.706039+00
6e086e01-b644-4f4b-b644-6d80bf63924d	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	900001	SPLIT_MENTOR_20	DEBIT	6000000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.707934+00
0f61389f-db32-40d7-aeb1-3f6d1add16a9	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	900001	SPLIT_LAB_10	DEBIT	3000000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.707467+00
127899a7-1dcb-4e34-ae22-4fc7c960a0e6	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	900002	ESCROW_DEPOSIT	CREDIT	30000000	VND	ESCROW_VAULT	Xác nhận ký quỹ đợt 2.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:42.865679+00
61c875e5-b8fa-485d-ad06-0625cfb63398	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	900002	SPLIT_TEAM_70	DEBIT	21000000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.902563+00
46ac893c-f5b4-4b10-aa0e-c310feba48d2	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	900002	SPLIT_MENTOR_20	DEBIT	6000000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.902754+00
2b9acd53-91f0-4a55-9d03-6aa659ff3922	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	900002	SPLIT_LAB_10	DEBIT	3000000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.90386+00
ca4c5de6-1af9-4d1f-8200-516f1673e6ae	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	900003	ESCROW_DEPOSIT	CREDIT	27000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900003, Order #900003).	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.44188+00
81917c9d-3705-41f3-a5f6-09a9fcd37d9a	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	900003	SPLIT_LAB_10	DEBIT	2700000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.499946+00
400536eb-8a53-4643-93c6-17412c52c04c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	900003	SPLIT_TEAM_70	DEBIT	18900000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.499636+00
e961bc46-25ca-4c2a-9ec8-404982930381	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	900003	SPLIT_MENTOR_20	DEBIT	5400000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.500208+00
03e9e6a2-f93a-4647-aebd-a510dd78075e	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	900004	ESCROW_DEPOSIT	CREDIT	27000000	VND	ESCROW_VAULT	Xác nhận ký quỹ đợt 2.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.621695+00
9cd9be32-b0cc-41c0-b391-a4a2ef5df1e4	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	900004	SPLIT_MENTOR_20	DEBIT	5400000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.657189+00
b32a52aa-b65e-439c-8ade-d8e36861e003	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	900004	SPLIT_TEAM_70	DEBIT	18900000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.656913+00
10edf9d4-1c89-4fa1-8bc3-e11e03ef2d3f	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	900004	SPLIT_LAB_10	DEBIT	2700000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.657411+00
09ae536c-0082-44e8-b124-41a3746856a9	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	900005	ESCROW_DEPOSIT	CREDIT	26000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900005, Order #900005).	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.280061+00
8ce87c09-f957-4829-a8b0-0990f564a5dd	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	900005	SPLIT_MENTOR_20	DEBIT	5200000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.345678+00
f68a4850-5b76-41d6-8e26-41330d1936c5	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	900005	SPLIT_TEAM_70	DEBIT	18200000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.346007+00
5e9c44db-f871-45e1-aa73-f1772dec5f30	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	900005	SPLIT_LAB_10	DEBIT	2600000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.347616+00
f61fca9f-88b5-46eb-bdf0-00e7fb9935db	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	900006	ESCROW_DEPOSIT	CREDIT	26000000	VND	ESCROW_VAULT	Xác nhận ký quỹ đợt 2.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.637703+00
f88d783d-f05f-46c4-8f1d-fef54be95dcb	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	900006	SPLIT_MENTOR_20	DEBIT	5200000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.717936+00
d751c6e3-d3f2-4e28-899a-ad4d45957fc4	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	900006	SPLIT_LAB_10	DEBIT	2600000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.71828+00
bbc227f5-29c6-464b-a79c-dfc21ec760db	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	900006	SPLIT_TEAM_70	DEBIT	18200000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.718549+00
560889f6-5cd2-4b1e-833e-788ce0e2540e	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	900007	ESCROW_DEPOSIT	CREDIT	25000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900007, Order #900007).	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.454973+00
6eb0aef2-f9bc-480f-8ef8-9c8f38902e41	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	900007	SPLIT_LAB_10	DEBIT	2500000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.535922+00
5ddad798-1939-429e-9bf7-808cf1757872	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	900007	SPLIT_MENTOR_20	DEBIT	5000000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.534094+00
f5e9fdc3-979a-4096-8b56-f25747c17a34	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	900007	SPLIT_TEAM_70	DEBIT	17500000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 1 - Bàn giao MVP & CSDL".	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.534425+00
22883f15-0385-40f8-958c-5f73f6c74014	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	900008	ESCROW_DEPOSIT	CREDIT	25000000	VND	ESCROW_VAULT	Xác nhận ký quỹ đợt 2.	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.665284+00
3d06be44-1a7d-48bf-8a71-f61c887d4643	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	900008	SPLIT_TEAM_70	DEBIT	17500000	VND	TEAM_LEADER	Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.717522+00
4dbc6200-b3d9-485b-896b-cd157dd9c058	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	ea612a7a-5e38-4a6d-9311-94d9fa50faa9	900010	ESCROW_DEPOSIT	CREDIT	22000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900010, Order #900010).	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	2026-12-15 08:06:50.711253+00
b340cf71-4b42-4542-98ca-d9b3d8fc779b	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	900008	SPLIT_MENTOR_20	DEBIT	5000000	VND	MENTOR	Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.717855+00
3f303435-c722-4b33-a32f-9b47fce46aa9	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	900008	SPLIT_LAB_10	DEBIT	2500000	VND	LAB_FUND	Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư 0 VND) cho cột mốc "Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production".	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.718716+00
2e8fee39-d164-4ef9-b3d4-74c29744102f	3d20c58f-e52f-45af-af34-4d3e43a152b4	8335486c-3b07-459f-8b6e-cef5a631ce6f	900009	ESCROW_DEPOSIT	CREDIT	24000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900009, Order #900009).	00000000-0000-4000-8000-000000000008	2026-12-15 08:06:49.827636+00
a46cc5eb-fba9-465a-9a12-72125e30fd9a	40c50d02-5834-47d3-aa66-3a965efeab36	db55e728-ff3f-45d8-a690-b6984a0ae8fd	900011	ESCROW_DEPOSIT	CREDIT	23000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900011, Order #900011).	286942d5-254f-47f0-9e55-b13142c01b4a	2026-12-15 08:06:51.620254+00
46ee7197-a85d-4080-8d69-f89e48108e62	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	67b1d05e-aba4-4f14-ad7d-3ffc76eaa331	900012	ESCROW_DEPOSIT	CREDIT	20000000	VND	ESCROW_VAULT	Đối soát tự động qua PayOS Webhook HMAC (Ref: FT-D13-900012, Order #900012).	c292e95f-7695-41cc-8d6c-0124e6b66ee8	2026-12-15 08:06:52.435032+00
\.


--
-- Data for Name: mentor_assignment_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.mentor_assignment_history (id, project_id, mentor_user_id, action, assigned_by, assigned_at) FROM stdin;
0ffce289-2561-4c68-883a-4704c3852f66	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000004	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:41.192+00
5bd7cf60-7a5a-46c8-81ac-d8c1d69ec079	30fd31fa-8b0a-4461-92b2-4b2612ee4452	37911fdd-86e9-49ae-91af-0327a50269c2	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:43.168+00
2bcac852-fc1c-4cbd-80a9-3243ec2e9444	db9805af-530d-4b40-9526-ac6babf1445e	321d6433-e607-4667-a5f6-efc2883b4972	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.926+00
df099634-6988-498c-a635-17776f82c776	4dee81bf-a8de-4094-81d6-74c0c8100443	82e011a4-1303-4875-b474-9b0c4c055b72	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:47.023+00
b4fc7dde-e79d-411c-acc1-216221943cc1	3d20c58f-e52f-45af-af34-4d3e43a152b4	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.984+00
74135d8e-7972-45cb-81ce-37f0df3e27f3	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	2133001b-ccc0-4d98-be57-ee48528f00fc	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:50.035+00
d29aa203-9a50-43c4-85d6-02bf5da35324	40c50d02-5834-47d3-aa66-3a965efeab36	ea300cea-795f-4e38-9c4d-d745777eede6	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:50.844+00
059a4128-e341-44ce-b0e8-a256b07667fe	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	4a305d5c-a900-42f4-8550-b2dca3605b83	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:51.793+00
2ab5ac3b-b82f-4c68-8dcb-d9c9d9abc04a	7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000004	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:52.691+00
983a04c4-38f1-4963-a302-04d007da98fc	974cfab8-d67f-4a26-b8f0-f18d798687a8	37911fdd-86e9-49ae-91af-0327a50269c2	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:53.182+00
5da2f351-78de-44a1-b641-e12d30857e70	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	321d6433-e607-4667-a5f6-efc2883b4972	ASSIGNED	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:53.415+00
\.


--
-- Data for Name: mentor_invitations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.mentor_invitations (id, project_id, mentor_user_id, invited_by, status, created_at, responded_at) FROM stdin;
44f745bc-8149-41dd-8d74-767d442e7e85	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000004	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:41.173555+00	2026-12-15 08:06:41.215+00
2d395edf-6e15-432d-8afc-705327c46a1c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	37911fdd-86e9-49ae-91af-0327a50269c2	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:43.148217+00	2026-12-15 08:06:43.177+00
2edfd04c-4af2-425c-abd1-5361d9d9c3de	db9805af-530d-4b40-9526-ac6babf1445e	321d6433-e607-4667-a5f6-efc2883b4972	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:44.907346+00	2026-12-15 08:06:44.936+00
6c5ac378-54d9-4620-9c7c-1a17206c22cc	4dee81bf-a8de-4094-81d6-74c0c8100443	82e011a4-1303-4875-b474-9b0c4c055b72	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:46.992259+00	2026-12-15 08:06:47.04+00
ff29b99e-60e8-4d6b-b3cf-5e735758a786	3d20c58f-e52f-45af-af34-4d3e43a152b4	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:48.959392+00	2026-12-15 08:06:48.999+00
ce420b6e-8bab-4fb0-a492-09e76270bb34	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	2133001b-ccc0-4d98-be57-ee48528f00fc	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:50.014468+00	2026-12-15 08:06:50.047+00
ad82af9e-2bed-4ce2-846a-dd7b562b00d1	40c50d02-5834-47d3-aa66-3a965efeab36	ea300cea-795f-4e38-9c4d-d745777eede6	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:50.832058+00	2026-12-15 08:06:50.852+00
3bf13661-d49b-4cd1-aa84-40e73d69d7bf	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	4a305d5c-a900-42f4-8550-b2dca3605b83	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:51.777947+00	2026-12-15 08:06:51.802+00
b04ef71d-aa99-4f43-b69e-ed7d6f5fb733	7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000004	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:52.669006+00	2026-12-15 08:06:52.706+00
d93463d7-e8dd-44dc-9547-bd544dd00686	a7793143-edfa-4521-a119-70b84517b5ab	4a305d5c-a900-42f4-8550-b2dca3605b83	00000000-0000-4000-8000-000000000002	PENDING	2026-12-15 08:06:53.017388+00	\N
17fa9399-a640-4248-a9d8-d2df986b2c5b	974cfab8-d67f-4a26-b8f0-f18d798687a8	37911fdd-86e9-49ae-91af-0327a50269c2	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:53.165007+00	2026-12-15 08:06:53.188+00
ca1b7e34-e645-4af4-a9cc-2fb416600e59	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	321d6433-e607-4667-a5f6-efc2883b4972	00000000-0000-4000-8000-000000000002	ACCEPTED	2026-12-15 08:06:53.393582+00	2026-12-15 08:06:53.429+00
\.


--
-- Data for Name: mentor_project_assignments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.mentor_project_assignments (project_id, mentor_user_id, assigned_by, assigned_at) FROM stdin;
f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000004	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:41.192+00
30fd31fa-8b0a-4461-92b2-4b2612ee4452	37911fdd-86e9-49ae-91af-0327a50269c2	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:43.168+00
db9805af-530d-4b40-9526-ac6babf1445e	321d6433-e607-4667-a5f6-efc2883b4972	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.926+00
4dee81bf-a8de-4094-81d6-74c0c8100443	82e011a4-1303-4875-b474-9b0c4c055b72	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:47.023+00
3d20c58f-e52f-45af-af34-4d3e43a152b4	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.984+00
b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	2133001b-ccc0-4d98-be57-ee48528f00fc	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:50.035+00
40c50d02-5834-47d3-aa66-3a965efeab36	ea300cea-795f-4e38-9c4d-d745777eede6	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:50.844+00
35829aeb-9ccf-4ed7-b23f-130730ca8f0b	4a305d5c-a900-42f4-8550-b2dca3605b83	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:51.793+00
7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000004	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:52.691+00
974cfab8-d67f-4a26-b8f0-f18d798687a8	37911fdd-86e9-49ae-91af-0327a50269c2	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:53.182+00
6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	321d6433-e607-4667-a5f6-efc2883b4972	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:53.415+00
\.


--
-- Data for Name: payment_orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_orders (id, order_code, project_id, enterprise_user_id, milestone_name, amount, currency, payment_mode, status, description, return_url, cancel_url, checkout_url, qr_code, signature, paid_at, created_at, updated_at) FROM stdin;
5f73cfa8-ba1d-4888-9fbd-3b06ea1fe270	260001	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	Ký quỹ Đợt 1 - SMARTPORT	30000000	VND	SANDBOX	PAID	Ky quy dot 1 SMARTPORT	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260001	00020101021238570010A000000727012700069704220113LABODC2600010208QRIBFTTA5303704540300000005802VN6304	de541417beee7a1484815d99bf8d76cf9b2f3828f0c779f20789e253e9e4450c	2026-12-15 08:06:42.619+00	2026-12-15 08:06:42.575805+00	2026-12-15 08:06:42.620491+00
9c5ad8a9-7e41-41e4-a1f7-f7720bf7eb7d	260002	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	Ký quỹ Đợt 1 - SAIGONCARE	27000000	VND	SANDBOX	PAID	Ky quy dot 1 SAIGONCARE	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260002	00020101021238570010A000000727012700069704220113LABODC2600020208QRIBFTTA5303704540270000005802VN6304	4b57d2403b32403367f7bcb8d06c28ea2d22f3b34388202bf345b165f2d5f7b7	2026-12-15 08:06:44.42+00	2026-12-15 08:06:44.398917+00	2026-12-15 08:06:44.421336+00
8ad9e07d-88a3-4a37-a2f7-3d7b5d738626	260003	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	Ký quỹ Đợt 1 - SMARTWMS	26000000	VND	SANDBOX	PAID	Ky quy dot 1 SMARTWMS	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260003	00020101021238570010A000000727012700069704220113LABODC2600030208QRIBFTTA5303704540260000005802VN6304	c44d6cd5e2a4a31d53762b48d2b1c20b5dbcea436eaf61e707beb425378a6996	2026-12-15 08:06:46.248+00	2026-12-15 08:06:46.222492+00	2026-12-15 08:06:46.248971+00
028b480e-0538-4279-a9e7-06da456e4fad	260004	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	Ký quỹ Đợt 1 - VIETLEARN	25000000	VND	SANDBOX	PAID	Ky quy dot 1 VIETLEARN	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260004	00020101021238570010A000000727012700069704220113LABODC2600040208QRIBFTTA5303704540250000005802VN6304	5cc0108b790bfbdcb5988aa965ae7a58587a655a1abe9b4738a55dd2c039ec0b	2026-12-15 08:06:48.416+00	2026-12-15 08:06:48.381206+00	2026-12-15 08:06:48.418755+00
21584f62-d14d-4170-bae9-15be7b37f9cc	260005	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000008	Ký quỹ Cột mốc 1 - EVBUS	24000000	VND	SANDBOX	PAID	Ky quy dot 1 EVBUS	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260005	00020101021238570010A000000727012700069704220113LABODC2600050208QRIBFTTA5303704540240000005802VN6304	b26d57494b37d778809ff742b51b2f93f84782354f0a0103e004342b4414ec0b	2026-12-15 08:06:49.788+00	2026-12-15 08:06:49.76934+00	2026-12-15 08:06:49.788479+00
c431a6a1-5580-465b-b503-f8246b920695	260006	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	Ký quỹ Cột mốc 1 - SOLAR	22000000	VND	SANDBOX	PAID	Ky quy dot 1 SOLAR	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260006	00020101021238570010A000000727012700069704220113LABODC2600060208QRIBFTTA5303704540220000005802VN6304	0e06bafb65647ccacaf9fc2085f9a20f957c3110d729489793929b56245882d8	2026-12-15 08:06:50.682+00	2026-12-15 08:06:50.667117+00	2026-12-15 08:06:50.682618+00
04518c06-7a2a-44b4-b88f-429c522edee9	260007	40c50d02-5834-47d3-aa66-3a965efeab36	286942d5-254f-47f0-9e55-b13142c01b4a	Ký quỹ Cột mốc 1 - OMNIPLUS	23000000	VND	SANDBOX	PAID	Ky quy dot 1 OMNIPLUS	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260007	00020101021238570010A000000727012700069704220113LABODC2600070208QRIBFTTA5303704540230000005802VN6304	f5f522c45691e75c41033ccdc809c8f50a5e6b6801065539733c2ada70e18bca	2026-12-15 08:06:51.584+00	2026-12-15 08:06:51.565564+00	2026-12-15 08:06:51.584474+00
adc30add-4a4a-4aa0-b721-89d1949c6d06	260008	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c292e95f-7695-41cc-8d6c-0124e6b66ee8	Ký quỹ Cột mốc 1 - EXPENSE	20000000	VND	SANDBOX	PAID	Ky quy dot 1 EXPENSE	http://localhost:5173/finance/payos-spike?status=return	http://localhost:5173/finance/payos-spike?status=cancel	https://sandbox.payos.vn/web/checkout/260008	00020101021238570010A000000727012700069704220113LABODC2600080208QRIBFTTA5303704540200000005802VN6304	0129f593ee666e2dfc921727442aceeebc20b16e7ac8f01faecbb425f09204e4	2026-12-15 08:06:52.408+00	2026-12-15 08:06:52.3937+00	2026-12-15 08:06:52.409054+00
\.


--
-- Data for Name: payment_webhook_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_webhook_events (id, provider, idempotency_key, order_code, raw_payload, signature, processed_at) FROM stdin;
94352cb4-ac7f-4b12-a3d7-3f3f8a2833ff	PAYOS	PAYOS-260001-FT26306999999	260001	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 30000000, "orderCode": 260001, "reference": "FT26306999999", "description": "Ky quy dot 1 SMARTPORT", "transactionDateTime": "2026-12-15T08:06:42.596Z"}, "desc": "success", "success": true, "signature": "6db162bd23041233b836bb23e2ad0ff1ca1bf4e950d99436afe6eda7ff6fae0b", "idempotencyKey": "PAYOS-260001-FT26306999999"}	6db162bd23041233b836bb23e2ad0ff1ca1bf4e950d99436afe6eda7ff6fae0b	2026-12-15 08:06:42.60886+00
f896196e-7a59-4dc1-9901-45fa36ee192e	PAYOS	MILESTONE-PAYOS-900001-FT-D13-900001	900001	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 30000000, "orderCode": 900001, "reference": "FT-D13-900001", "description": "ESCROW d099a3df-f323-421e", "transactionDateTime": "2026-12-15T08:06:42.635Z"}, "desc": "success", "success": true, "signature": "aa0dd3b2d48667a51562dcc48cebfe23bd51fb3461f0047122989349e91ad9ff", "idempotencyKey": "MILESTONE-PAYOS-900001-FT-D13-900001"}	aa0dd3b2d48667a51562dcc48cebfe23bd51fb3461f0047122989349e91ad9ff	2026-12-15 08:06:42.655551+00
cf9d7b39-4270-4883-b21a-4148026a02c4	PAYOS	PAYOS-260002-FT26306999999	260002	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 27000000, "orderCode": 260002, "reference": "FT26306999999", "description": "Ky quy dot 1 SAIGONCARE", "transactionDateTime": "2026-12-15T08:06:44.409Z"}, "desc": "success", "success": true, "signature": "8f22345629b6993ba2d42e65b7e97fdef38b93a3f1a352e922198bc8045423cb", "idempotencyKey": "PAYOS-260002-FT26306999999"}	8f22345629b6993ba2d42e65b7e97fdef38b93a3f1a352e922198bc8045423cb	2026-12-15 08:06:44.414089+00
03b4ab1f-0896-4703-9272-beeb9e142d11	PAYOS	MILESTONE-PAYOS-900003-FT-D13-900003	900003	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 27000000, "orderCode": 900003, "reference": "FT-D13-900003", "description": "ESCROW 848a05c4-ab43-4dbc", "transactionDateTime": "2026-12-15T08:06:44.431Z"}, "desc": "success", "success": true, "signature": "9db55356d87f253ccc4415f70bc628e37b3f042369c7bde5787c3d623e6048f1", "idempotencyKey": "MILESTONE-PAYOS-900003-FT-D13-900003"}	9db55356d87f253ccc4415f70bc628e37b3f042369c7bde5787c3d623e6048f1	2026-12-15 08:06:44.447892+00
d81a4828-90cd-4673-b8c4-afc34dc55b10	PAYOS	PAYOS-260003-FT26306999999	260003	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 26000000, "orderCode": 260003, "reference": "FT26306999999", "description": "Ky quy dot 1 SMARTWMS", "transactionDateTime": "2026-12-15T08:06:46.237Z"}, "desc": "success", "success": true, "signature": "200dbcbcb72f4b20ea55a151d6cd4ea6e110198643456868cc801533ab0fb94d", "idempotencyKey": "PAYOS-260003-FT26306999999"}	200dbcbcb72f4b20ea55a151d6cd4ea6e110198643456868cc801533ab0fb94d	2026-12-15 08:06:46.244322+00
2be1c101-9390-4282-8bd3-a0d8a24c52dd	PAYOS	MILESTONE-PAYOS-900005-FT-D13-900005	900005	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 26000000, "orderCode": 900005, "reference": "FT-D13-900005", "description": "ESCROW 16b43a8b-1434-4e17", "transactionDateTime": "2026-12-15T08:06:46.261Z"}, "desc": "success", "success": true, "signature": "8fd5fdccd8930c4fb2a2df4a03fe4ce406f7c522fd0f89583c61842e42ba4822", "idempotencyKey": "MILESTONE-PAYOS-900005-FT-D13-900005"}	8fd5fdccd8930c4fb2a2df4a03fe4ce406f7c522fd0f89583c61842e42ba4822	2026-12-15 08:06:46.28699+00
02329a2f-a11c-4d16-8edf-837aa5187338	PAYOS	PAYOS-260004-FT26306999999	260004	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 25000000, "orderCode": 260004, "reference": "FT26306999999", "description": "Ky quy dot 1 VIETLEARN", "transactionDateTime": "2026-12-15T08:06:48.401Z"}, "desc": "success", "success": true, "signature": "63a1cd1e8213618f02348166ee59709b6bc8f976a009d2cc260f8a9dfcc06126", "idempotencyKey": "PAYOS-260004-FT26306999999"}	63a1cd1e8213618f02348166ee59709b6bc8f976a009d2cc260f8a9dfcc06126	2026-12-15 08:06:48.408346+00
da7b347d-eef3-499e-8926-00a1b5c22cf3	PAYOS	MILESTONE-PAYOS-900007-FT-D13-900007	900007	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 25000000, "orderCode": 900007, "reference": "FT-D13-900007", "description": "ESCROW b0d2736f-63a3-4b8f", "transactionDateTime": "2026-12-15T08:06:48.432Z"}, "desc": "success", "success": true, "signature": "7162239e1c16b46260f54596aa47b9cccce07830944be7dd0c160e96938a3f94", "idempotencyKey": "MILESTONE-PAYOS-900007-FT-D13-900007"}	7162239e1c16b46260f54596aa47b9cccce07830944be7dd0c160e96938a3f94	2026-12-15 08:06:48.462174+00
ce82cbf9-b717-48b7-b6ba-9365a5615d43	PAYOS	PAYOS-260005-FT26306999999	260005	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 24000000, "orderCode": 260005, "reference": "FT26306999999", "description": "Ky quy dot 1 EVBUS", "transactionDateTime": "2026-12-15T08:06:49.780Z"}, "desc": "success", "success": true, "signature": "a7433868eefc3834a82f71296915b587df71cb3a09b6d0561c5f1f4c4ef2ae4c", "idempotencyKey": "PAYOS-260005-FT26306999999"}	a7433868eefc3834a82f71296915b587df71cb3a09b6d0561c5f1f4c4ef2ae4c	2026-12-15 08:06:49.784611+00
a5b7b868-393d-43b4-8ee8-80f318531be2	PAYOS	MILESTONE-PAYOS-900009-FT-D13-900009	900009	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 24000000, "orderCode": 900009, "reference": "FT-D13-900009", "description": "ESCROW 8335486c-3b07-459f", "transactionDateTime": "2026-12-15T08:06:49.815Z"}, "desc": "success", "success": true, "signature": "b85cf1fb4f1232e9b505dd4b6d7295e2fdfdd7bbfaf6a3a36f73a23f1e292d87", "idempotencyKey": "MILESTONE-PAYOS-900009-FT-D13-900009"}	b85cf1fb4f1232e9b505dd4b6d7295e2fdfdd7bbfaf6a3a36f73a23f1e292d87	2026-12-15 08:06:49.833238+00
2a01cf2d-455f-48ee-81cd-f753ed4d513f	PAYOS	PAYOS-260006-FT26306999999	260006	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 22000000, "orderCode": 260006, "reference": "FT26306999999", "description": "Ky quy dot 1 SOLAR", "transactionDateTime": "2026-12-15T08:06:50.675Z"}, "desc": "success", "success": true, "signature": "a3d99509dc688daebd2ea454c060cf025118cf5aa9262f830e1631d4a90d4c22", "idempotencyKey": "PAYOS-260006-FT26306999999"}	a3d99509dc688daebd2ea454c060cf025118cf5aa9262f830e1631d4a90d4c22	2026-12-15 08:06:50.677942+00
a7aab22e-f73f-476a-9fe1-a8b3b703dbfc	PAYOS	MILESTONE-PAYOS-900010-FT-D13-900010	900010	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 22000000, "orderCode": 900010, "reference": "FT-D13-900010", "description": "ESCROW ea612a7a-5e38-4a6d", "transactionDateTime": "2026-12-15T08:06:50.702Z"}, "desc": "success", "success": true, "signature": "1b291c7cb9d2ca86a4d5306cb8181a3f260a948de13fcf9c3d73ce76744fe70a", "idempotencyKey": "MILESTONE-PAYOS-900010-FT-D13-900010"}	1b291c7cb9d2ca86a4d5306cb8181a3f260a948de13fcf9c3d73ce76744fe70a	2026-12-15 08:06:50.715182+00
0d8c9fad-a0f9-4dee-a248-2e5ec676e01b	PAYOS	PAYOS-260007-FT26306999999	260007	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 23000000, "orderCode": 260007, "reference": "FT26306999999", "description": "Ky quy dot 1 OMNIPLUS", "transactionDateTime": "2026-12-15T08:06:51.576Z"}, "desc": "success", "success": true, "signature": "37a470d4d75e2d91228bde47e87fea5db19e03f92a4cd10d8ed864b09751fc23", "idempotencyKey": "PAYOS-260007-FT26306999999"}	37a470d4d75e2d91228bde47e87fea5db19e03f92a4cd10d8ed864b09751fc23	2026-12-15 08:06:51.581355+00
4cd774ae-29ee-4806-b9db-0b6bc03f0aec	PAYOS	MILESTONE-PAYOS-900011-FT-D13-900011	900011	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 23000000, "orderCode": 900011, "reference": "FT-D13-900011", "description": "ESCROW db55e728-ff3f-45d8", "transactionDateTime": "2026-12-15T08:06:51.605Z"}, "desc": "success", "success": true, "signature": "e215a358960758ac9d2e976735c59055ac05038f9a64430ec7ac9cc913a8c4a6", "idempotencyKey": "MILESTONE-PAYOS-900011-FT-D13-900011"}	e215a358960758ac9d2e976735c59055ac05038f9a64430ec7ac9cc913a8c4a6	2026-12-15 08:06:51.626037+00
46887156-e2dc-4b6c-bf73-e08077dd65ad	PAYOS	PAYOS-260008-FT26306999999	260008	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 20000000, "orderCode": 260008, "reference": "FT26306999999", "description": "Ky quy dot 1 EXPENSE", "transactionDateTime": "2026-12-15T08:06:52.401Z"}, "desc": "success", "success": true, "signature": "72bdcef9871a7db12748b7e3717d46eac2de7e677e30f75cb02910a36b38a449", "idempotencyKey": "PAYOS-260008-FT26306999999"}	72bdcef9871a7db12748b7e3717d46eac2de7e677e30f75cb02910a36b38a449	2026-12-15 08:06:52.403916+00
d268d94d-cf7a-4be1-afe4-6f73197f5706	PAYOS	MILESTONE-PAYOS-900012-FT-D13-900012	900012	{"code": "00", "data": {"code": "00", "desc": "Thành công", "amount": 20000000, "orderCode": 900012, "reference": "FT-D13-900012", "description": "ESCROW 67b1d05e-aba4-4f14", "transactionDateTime": "2026-12-15T08:06:52.427Z"}, "desc": "success", "success": true, "signature": "3f5b792af1dfeadc373d03fc6f4796bea1aa4192d1985127de14c72cb1c1ba93", "idempotencyKey": "MILESTONE-PAYOS-900012-FT-D13-900012"}	3f5b792af1dfeadc373d03fc6f4796bea1aa4192d1985127de14c72cb1c1ba93	2026-12-15 08:06:52.439685+00
\.


--
-- Data for Name: progress_reports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.progress_reports (id, project_id, team_id, author_user_id, author_role, period_type, period_start, period_end, summary, progress, blockers, next_steps, status, version, reviewer_user_id, review_note, revisions, created_at, updated_at) FROM stdin;
4986a435-7b1a-4f3d-b24a-f82e56f90c9f	f1dce056-f4c3-44b0-ac82-91784fa89908	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000005	TALENT_LEADER	MONTH	2026-11-01	2026-11-30	Hoàn tất 100% các hạng mục bàn giao của dự án Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH).	Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.	Không còn vướng mắc tồn đọng.	Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.	APPROVED	1	00000000-0000-4000-8000-000000000004	\N	[{"content": {"summary": "Hoàn tất 100% các hạng mục bàn giao của dự án Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH).", "blockers": "Không còn vướng mắc tồn đọng.", "progress": "Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.", "nextSteps": "Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.", "periodEnd": "2026-11-30", "periodType": "MONTH", "periodStart": "2026-11-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:42.324Z", "updatedBy": "00000000-0000-4000-8000-000000000005"}]	2026-12-15 08:06:42.329088+00	2026-12-15 08:06:42.416095+00
eee73faf-e1a6-4221-a69f-ed5ee77961ef	30fd31fa-8b0a-4461-92b2-4b2612ee4452	97f2c1f4-0f75-42cc-8171-10e528330ffc	9648bad2-83fa-4ed7-a29c-adc31aa24b82	TALENT_LEADER	MONTH	2026-11-01	2026-11-30	Hoàn tất 100% các hạng mục bàn giao của dự án Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare.	Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.	Không còn vướng mắc tồn đọng.	Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.	APPROVED	1	37911fdd-86e9-49ae-91af-0327a50269c2	\N	[{"content": {"summary": "Hoàn tất 100% các hạng mục bàn giao của dự án Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare.", "blockers": "Không còn vướng mắc tồn đọng.", "progress": "Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.", "nextSteps": "Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.", "periodEnd": "2026-11-30", "periodType": "MONTH", "periodStart": "2026-11-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:44.187Z", "updatedBy": "9648bad2-83fa-4ed7-a29c-adc31aa24b82"}]	2026-12-15 08:06:44.188348+00	2026-12-15 08:06:44.268029+00
4ec1b124-f275-48de-956c-8cdedcea9915	db9805af-530d-4b40-9526-ac6babf1445e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	349b9003-34d5-467d-bec6-5d8956f9784f	TALENT_LEADER	MONTH	2026-11-01	2026-11-30	Hoàn tất 100% các hạng mục bàn giao của dự án Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS).	Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.	Không còn vướng mắc tồn đọng.	Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.	APPROVED	1	321d6433-e607-4667-a5f6-efc2883b4972	\N	[{"content": {"summary": "Hoàn tất 100% các hạng mục bàn giao của dự án Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS).", "blockers": "Không còn vướng mắc tồn đọng.", "progress": "Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.", "nextSteps": "Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.", "periodEnd": "2026-11-30", "periodType": "MONTH", "periodStart": "2026-11-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:45.961Z", "updatedBy": "349b9003-34d5-467d-bec6-5d8956f9784f"}]	2026-12-15 08:06:45.969965+00	2026-12-15 08:06:46.090598+00
2cb5ddf4-e1a0-41d2-b772-9211d3c2d945	4dee81bf-a8de-4094-81d6-74c0c8100443	4f101ce9-4356-4eda-940e-8b79017a25a0	3593bbad-3412-468c-8bb9-f0883f983215	TALENT_LEADER	MONTH	2026-11-01	2026-11-30	Hoàn tất 100% các hạng mục bàn giao của dự án Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS.	Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.	Không còn vướng mắc tồn đọng.	Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.	APPROVED	1	82e011a4-1303-4875-b474-9b0c4c055b72	\N	[{"content": {"summary": "Hoàn tất 100% các hạng mục bàn giao của dự án Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS.", "blockers": "Không còn vướng mắc tồn đọng.", "progress": "Vượt qua kiểm thử E2E, đối soát tài chính và triển khai thử nghiệm thành công.", "nextSteps": "Bàn giao mã nguồn, tài liệu vận hành và đóng dự án.", "periodEnd": "2026-11-30", "periodType": "MONTH", "periodStart": "2026-11-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:48.122Z", "updatedBy": "3593bbad-3412-468c-8bb9-f0883f983215"}]	2026-12-15 08:06:48.126602+00	2026-12-15 08:06:48.226837+00
d3c48e4e-3571-47d8-b54e-216e16c49541	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8164c23b-576d-400c-bc5a-95c521469178	e763994d-5756-4fdb-995a-802296ed99f2	TALENT_LEADER	MONTH	2026-12-01	2026-12-15	Cập nhật tiến độ giữa tháng 12 cho dự án Hệ thống Giám sát Sản lượng Điện Mặt trời Áp mái & Cảnh báo Inverter.	Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.	Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.	Hoàn tất bàn giao Cột mốc 1 trong tuần tới.	SUBMITTED	1	\N	\N	[{"content": {"summary": "Cập nhật tiến độ giữa tháng 12 cho dự án Hệ thống Giám sát Sản lượng Điện Mặt trời Áp mái & Cảnh báo Inverter.", "blockers": "Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.", "progress": "Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.", "nextSteps": "Hoàn tất bàn giao Cột mốc 1 trong tuần tới.", "periodEnd": "2026-12-15", "periodType": "MONTH", "periodStart": "2026-12-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:50.724Z", "updatedBy": "e763994d-5756-4fdb-995a-802296ed99f2"}]	2026-12-15 08:06:50.725757+00	2026-12-15 08:06:50.746935+00
242df148-fdb3-43e9-8ec2-ec1dfc066c3c	3d20c58f-e52f-45af-af34-4d3e43a152b4	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	TALENT_LEADER	MONTH	2026-12-01	2026-12-15	Cập nhật tiến độ giữa tháng 12 cho dự án Hệ thống Giám sát Hành trình & Tối ưu Lộ trình Đội xe Bus Điện.	Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.	Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.	Hoàn tất bàn giao Cột mốc 1 trong tuần tới.	SUBMITTED	1	\N	\N	[{"content": {"summary": "Cập nhật tiến độ giữa tháng 12 cho dự án Hệ thống Giám sát Hành trình & Tối ưu Lộ trình Đội xe Bus Điện.", "blockers": "Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.", "progress": "Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.", "nextSteps": "Hoàn tất bàn giao Cột mốc 1 trong tuần tới.", "periodEnd": "2026-12-15", "periodType": "MONTH", "periodStart": "2026-12-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:49.845Z", "updatedBy": "fef91cbf-a5df-4aa8-be3f-161a1b7b88ee"}]	2026-12-15 08:06:49.846756+00	2026-12-15 08:06:49.870883+00
6a124c40-3cc4-4135-bb7f-a505ff0fcb4a	40c50d02-5834-47d3-aa66-3a965efeab36	9b1cf39e-7661-402a-96a5-f4737a372b08	c0c0fddf-534e-4a25-9237-1bf97b2091d8	TALENT_LEADER	MONTH	2026-12-01	2026-12-15	Cập nhật tiến độ giữa tháng 12 cho dự án Cổng Đồng bộ Tồn kho Đa sàn TMĐT & Quản lý Đơn hàng OmniPlus.	Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.	Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.	Hoàn tất bàn giao Cột mốc 1 trong tuần tới.	SUBMITTED	1	\N	\N	[{"content": {"summary": "Cập nhật tiến độ giữa tháng 12 cho dự án Cổng Đồng bộ Tồn kho Đa sàn TMĐT & Quản lý Đơn hàng OmniPlus.", "blockers": "Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.", "progress": "Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.", "nextSteps": "Hoàn tất bàn giao Cột mốc 1 trong tuần tới.", "periodEnd": "2026-12-15", "periodType": "MONTH", "periodStart": "2026-12-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:51.636Z", "updatedBy": "c0c0fddf-534e-4a25-9237-1bf97b2091d8"}]	2026-12-15 08:06:51.637817+00	2026-12-15 08:06:51.666425+00
56e51633-8229-4040-b575-593aa30799bc	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c1769b3e-80e8-40f9-a501-91c25600f40c	d342c559-016f-4526-a143-37edf648deb1	TALENT_LEADER	MONTH	2026-12-01	2026-12-15	Cập nhật tiến độ giữa tháng 12 cho dự án Ứng dụng Quản lý Chi phí Công tác & Duyệt Tạm ứng Doanh nghiệp.	Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.	Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.	Hoàn tất bàn giao Cột mốc 1 trong tuần tới.	SUBMITTED	1	\N	\N	[{"content": {"summary": "Cập nhật tiến độ giữa tháng 12 cho dự án Ứng dụng Quản lý Chi phí Công tác & Duyệt Tạm ứng Doanh nghiệp.", "blockers": "Cần doanh nghiệp cung cấp thêm dữ liệu mẫu thực tế để test tải.", "progress": "Đã hoàn tất 1/3 hạng mục chính, 1 hạng mục đang chờ Mentor duyệt.", "nextSteps": "Hoàn tất bàn giao Cột mốc 1 trong tuần tới.", "periodEnd": "2026-12-15", "periodType": "MONTH", "periodStart": "2026-12-01"}, "version": 1, "updatedAt": "2026-12-15T08:06:52.451Z", "updatedBy": "d342c559-016f-4526-a143-37edf648deb1"}]	2026-12-15 08:06:52.454124+00	2026-12-15 08:06:52.499115+00
\.


--
-- Data for Name: project_audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_audit_logs (id, project_id, actor_user_id, actor_role, action, from_status, to_status, reason_code, reason_note, created_at) FROM stdin;
38bcd53e-ba5a-4215-a48f-d8e29fabb66c	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:41.082252+00
9d6153d2-302b-4ace-9339-89776b9cf2e0	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:41.108266+00
b7321e88-e014-40e6-bf0c-141b49b0ea78	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Phê duyệt dự án "Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH)" — phạm vi và ngân sách rõ ràng.	2026-12-15 08:06:41.130718+00
d08159b9-3bcc-489c-9d8c-27a1115cef88	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển chính thức.	2026-12-15 08:06:41.154451+00
186454ba-82ac-4f43-ab56-1101538a225e	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã chốt đủ 3 thành viên chính thức.	2026-12-15 08:06:41.739645+00
d909088d-5484-4892-a9cb-b8d7c9746aa0	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:41.772903+00
5b09a3f3-857c-431d-88b5-6e5b67ad9702	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000004	MENTOR	DISTRIBUTE_TEAM_70_POOL	IN_PROGRESS	IN_PROGRESS	\N	Phân bổ quỹ 70% cột mốc 1.	2026-12-15 08:06:42.78674+00
256a548d-e7ec-4fed-92ee-512be57d1b30	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	IN_PROGRESS	IN_PROGRESS	\N	[d099a3df-f323-421e-935e-3f78322ce4ee] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-SMARTPORT-M1).	2026-12-15 08:06:42.822989+00
e087bed5-e51d-427c-89ce-dabf8481f645	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	ENTERPRISE	COMPLETE_PROJECT	IN_PROGRESS	COMPLETED	\N	Nghiệm thu đạt yêu cầu đợt 2, đồng ý giải ngân 70/20/10.	2026-12-15 08:06:42.930102+00
e7a16d38-9b51-4b26-bbf2-fd4ac5bb8310	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000004	MENTOR	DISTRIBUTE_TEAM_70_POOL	COMPLETED	COMPLETED	\N	Phân bổ quỹ 70% cột mốc 2.	2026-12-15 08:06:42.969093+00
46b39700-72ab-4136-ad12-7494935df23d	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	COMPLETED	COMPLETED	\N	[c59a11c6-56b5-4f87-af6b-626785faf504] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-SMARTPORT-M2).	2026-12-15 08:06:42.997567+00
7b0ff14c-ceb6-45f5-8eac-47b401c3a9e7	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	ENTERPRISE	SIGN_PROJECT_CLOSURE_DOSSIER	COMPLETED	COMPLETED	\N	[CLS-ODC-2026-001] Đánh giá hài lòng: 5/5 — Nhóm sinh viên UTH và Mentor làm việc rất chuyên nghiệp, sản phẩm vượt kỳ vọng của SGP Tech.	2026-12-15 08:06:43.032799+00
62fdd388-754f-4873-9323-3ea4d8e32d68	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:43.052275+00
853e01f0-83b0-4ed7-8b52-2d65a27e6f09	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:43.072267+00
5ee3c457-21d5-404c-95c0-729f56299431	30fd31fa-8b0a-4461-92b2-4b2612ee4452	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Phê duyệt dự án "Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare" — phạm vi và ngân sách rõ ràng.	2026-12-15 08:06:43.097756+00
995723ca-5d94-4f01-9e5a-e4f2782fc8db	30fd31fa-8b0a-4461-92b2-4b2612ee4452	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển chính thức.	2026-12-15 08:06:43.124853+00
97060d2d-0319-446d-bddd-c0ccaa9e1c44	30fd31fa-8b0a-4461-92b2-4b2612ee4452	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã chốt đủ 3 thành viên chính thức.	2026-12-15 08:06:43.657427+00
63f5b3c8-64f3-474b-8575-85e5b7d858b9	30fd31fa-8b0a-4461-92b2-4b2612ee4452	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:43.687805+00
26d82092-ccf0-446f-8823-6c40acf584c3	30fd31fa-8b0a-4461-92b2-4b2612ee4452	37911fdd-86e9-49ae-91af-0327a50269c2	MENTOR	DISTRIBUTE_TEAM_70_POOL	IN_PROGRESS	IN_PROGRESS	\N	Phân bổ quỹ 70% cột mốc 1.	2026-12-15 08:06:44.553828+00
1848ce33-fe47-4480-8751-359ec02b351d	30fd31fa-8b0a-4461-92b2-4b2612ee4452	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	IN_PROGRESS	IN_PROGRESS	\N	[848a05c4-ab43-4dbc-b6ef-c332abccfd39] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-SAIGONCARE-M1).	2026-12-15 08:06:44.585921+00
794d3e6c-4abd-4963-97a3-997d1bc63c8c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	COMPLETE_PROJECT	IN_PROGRESS	COMPLETED	\N	Nghiệm thu đạt yêu cầu đợt 2, đồng ý giải ngân 70/20/10.	2026-12-15 08:06:44.684729+00
b20c8aa1-84be-4c1c-ad6d-13c36170e564	30fd31fa-8b0a-4461-92b2-4b2612ee4452	37911fdd-86e9-49ae-91af-0327a50269c2	MENTOR	DISTRIBUTE_TEAM_70_POOL	COMPLETED	COMPLETED	\N	Phân bổ quỹ 70% cột mốc 2.	2026-12-15 08:06:44.711036+00
2af10068-5e08-46e1-a780-48fcbeee3776	30fd31fa-8b0a-4461-92b2-4b2612ee4452	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	COMPLETED	COMPLETED	\N	[5d6e8414-d454-42f5-918c-82544c998bcc] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-SAIGONCARE-M2).	2026-12-15 08:06:44.735491+00
4ecc75e0-08a7-4752-bfae-cacb89d32e64	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	SIGN_PROJECT_CLOSURE_DOSSIER	COMPLETED	COMPLETED	\N	[CLS-ODC-2026-002] Đánh giá hài lòng: 5/5 — Hệ thống chạy ổn định, giao diện bệnh nhân rất dễ sử dụng, sẽ tiếp tục tài trợ giai đoạn 2.	2026-12-15 08:06:44.776953+00
9563427d-fe21-4b99-82c0-0c824ccb4134	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:44.805751+00
d638560e-955d-4a00-96bb-9248b2da1db4	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:44.833753+00
abb86577-dd7c-4e79-93f7-a8d12ff84348	db9805af-530d-4b40-9526-ac6babf1445e	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Phê duyệt dự án "Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS)" — phạm vi và ngân sách rõ ràng.	2026-12-15 08:06:44.861357+00
5ec1f187-a5e9-4d1c-9ce7-4affafd36ce2	db9805af-530d-4b40-9526-ac6babf1445e	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển chính thức.	2026-12-15 08:06:44.889493+00
31650fee-c98a-42ea-a4d7-67240600ce6b	db9805af-530d-4b40-9526-ac6babf1445e	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã chốt đủ 3 thành viên chính thức.	2026-12-15 08:06:45.292814+00
36c1bb68-262c-48c6-95f9-428731bee439	db9805af-530d-4b40-9526-ac6babf1445e	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:45.355667+00
7d0b66a6-fee0-4b9a-beba-ba465da02478	db9805af-530d-4b40-9526-ac6babf1445e	321d6433-e607-4667-a5f6-efc2883b4972	MENTOR	DISTRIBUTE_TEAM_70_POOL	IN_PROGRESS	IN_PROGRESS	\N	Phân bổ quỹ 70% cột mốc 1.	2026-12-15 08:06:46.461888+00
2c374656-4e0c-46f2-9697-a47f94ad27f6	db9805af-530d-4b40-9526-ac6babf1445e	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	IN_PROGRESS	IN_PROGRESS	\N	[16b43a8b-1434-4e17-a67b-31e6cbb66599] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-SMARTWMS-M1).	2026-12-15 08:06:46.540576+00
08679a70-adab-47c8-a3af-6f3aec5f2750	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	COMPLETE_PROJECT	IN_PROGRESS	COMPLETED	\N	Nghiệm thu đạt yêu cầu đợt 2, đồng ý giải ngân 70/20/10.	2026-12-15 08:06:46.7574+00
d3081d60-49f7-415f-94d0-6eb308c3e6ae	db9805af-530d-4b40-9526-ac6babf1445e	321d6433-e607-4667-a5f6-efc2883b4972	MENTOR	DISTRIBUTE_TEAM_70_POOL	COMPLETED	COMPLETED	\N	Phân bổ quỹ 70% cột mốc 2.	2026-12-15 08:06:46.788412+00
070e7bbb-b749-45ea-ae56-180d3586c9d0	db9805af-530d-4b40-9526-ac6babf1445e	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	COMPLETED	COMPLETED	\N	[27805fa7-89cb-41c7-92dc-1cd46cd0fc49] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-SMARTWMS-M2).	2026-12-15 08:06:46.820203+00
5a66af59-9bed-49d5-bb13-182225d7a6b9	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	SIGN_PROJECT_CLOSURE_DOSSIER	COMPLETED	COMPLETED	\N	[CLS-ODC-2026-003] Đánh giá hài lòng: 4/5 — Tiến độ bàn giao đúng hạn, tài liệu vận hành chi tiết, nhóm phản hồi chỉnh sửa rất nhanh.	2026-12-15 08:06:46.853027+00
b7b9a93d-911e-4dfd-848b-167b6fa55eba	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:46.879032+00
08477567-0a07-4079-99cf-4b8ec33f0a69	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:46.903282+00
03961535-ed27-4452-9d8c-831561313174	4dee81bf-a8de-4094-81d6-74c0c8100443	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Phê duyệt dự án "Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS" — phạm vi và ngân sách rõ ràng.	2026-12-15 08:06:46.938485+00
b1c020a5-6371-452d-bef2-fbed19c8eaef	4dee81bf-a8de-4094-81d6-74c0c8100443	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển chính thức.	2026-12-15 08:06:46.970336+00
314fe900-4033-4ed9-9a44-21ac19fb40ae	4dee81bf-a8de-4094-81d6-74c0c8100443	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã chốt đủ 3 thành viên chính thức.	2026-12-15 08:06:47.466337+00
bd026195-b967-4935-beab-e9a2691dc64c	4dee81bf-a8de-4094-81d6-74c0c8100443	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:47.518912+00
9ffe5f79-a99b-4c1d-8488-f2fa4dbc0ca2	4dee81bf-a8de-4094-81d6-74c0c8100443	82e011a4-1303-4875-b474-9b0c4c055b72	MENTOR	DISTRIBUTE_TEAM_70_POOL	IN_PROGRESS	IN_PROGRESS	\N	Phân bổ quỹ 70% cột mốc 1.	2026-12-15 08:06:48.593445+00
2145d186-86d9-4797-bcd1-16ccaef58515	4dee81bf-a8de-4094-81d6-74c0c8100443	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	IN_PROGRESS	IN_PROGRESS	\N	[b0d2736f-63a3-4b8f-a58d-4f3db778074d] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-VIETLEARN-M1).	2026-12-15 08:06:48.619541+00
c780cacb-7a85-402a-8490-49cb219627d2	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	COMPLETE_PROJECT	IN_PROGRESS	COMPLETED	\N	Nghiệm thu đạt yêu cầu đợt 2, đồng ý giải ngân 70/20/10.	2026-12-15 08:06:48.74578+00
b9780a67-1791-46af-b88c-92e945101178	4dee81bf-a8de-4094-81d6-74c0c8100443	82e011a4-1303-4875-b474-9b0c4c055b72	MENTOR	DISTRIBUTE_TEAM_70_POOL	COMPLETED	COMPLETED	\N	Phân bổ quỹ 70% cột mốc 2.	2026-12-15 08:06:48.775143+00
ad76a85a-b302-43b3-886d-57b267b53552	4dee81bf-a8de-4094-81d6-74c0c8100443	00000000-0000-4000-8000-000000000002	LAB_ADMIN	EXECUTE_PAYOUT_ORDERS	COMPLETED	COMPLETED	\N	[6bb3510f-da99-408f-b1ae-9373f85f17dc] Đã thực thi 3 lệnh chi trả ngân hàng (UTH-VCB-VIETLEARN-M2).	2026-12-15 08:06:48.801575+00
2b0e13b7-988b-458b-a549-c03d7896ca71	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	SIGN_PROJECT_CLOSURE_DOSSIER	COMPLETED	COMPLETED	\N	[CLS-ODC-2026-004] Đánh giá hài lòng: 5/5 — Sản phẩm hoàn thiện rất tốt, sẵn sàng đưa vào phục vụ các khóa đào tạo ngay lập tức.	2026-12-15 08:06:48.840919+00
c7743207-d294-4dc5-9a08-6fd385099bbd	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000008	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:48.874097+00
b56d3763-579d-4c87-9ff4-c1f93fa6c3ff	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000008	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:48.895782+00
a698aeae-6e34-451d-8c7d-18e5d17bc42a	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề tài thực tiễn cao, duyệt triển khai.	2026-12-15 08:06:48.917569+00
392c6dec-08e0-4cb9-9487-9235288ba37a	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển.	2026-12-15 08:06:48.942545+00
ce3716de-d7ed-4d1b-bf92-be60bdcdfa0b	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã đủ nhân sự triển khai.	2026-12-15 08:06:50.39189+00
63930c80-da92-4c9c-8be6-651c4dd26376	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:50.409738+00
17a1e595-b2db-4f04-95b4-2f5f741936eb	40c50d02-5834-47d3-aa66-3a965efeab36	286942d5-254f-47f0-9e55-b13142c01b4a	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:50.768337+00
73886fb3-134c-4b84-9065-46d496ae8b1a	40c50d02-5834-47d3-aa66-3a965efeab36	286942d5-254f-47f0-9e55-b13142c01b4a	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:50.785159+00
84f1b6e6-8f64-4800-b070-6a9aac4fb397	40c50d02-5834-47d3-aa66-3a965efeab36	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề tài thực tiễn cao, duyệt triển khai.	2026-12-15 08:06:50.801752+00
b6de1808-03b0-4de7-bbe4-e407d5b3df35	40c50d02-5834-47d3-aa66-3a965efeab36	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển.	2026-12-15 08:06:50.820389+00
55eaa488-0356-4ec1-a8d8-dbce23c41996	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã đủ nhân sự triển khai.	2026-12-15 08:06:52.109195+00
25fba13e-2447-4243-95a3-c70852a01bf6	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:52.125785+00
3e2333b9-853e-438b-acd5-236e31e2005a	7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000008	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:52.533029+00
5779fd98-0a14-46d0-bd13-9a57912eadec	7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000008	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:52.564704+00
1cb5677e-1ad5-4c2f-aad6-f9fa4e0d41ed	7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề xuất đạt chuẩn LabOdc, phê duyệt mở tuyển.	2026-12-15 08:06:52.605542+00
2493b196-a2eb-482c-8d46-6184d7388e84	7b701634-f829-4c52-b43d-f4379ee6054a	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:52.651869+00
4b76fef8-15d8-4d18-9468-2c4dbfbc4037	a7793143-edfa-4521-a119-70b84517b5ab	c292e95f-7695-41cc-8d6c-0124e6b66ee8	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:52.929932+00
89867ac8-9fa5-4844-877a-9d18373b442f	a7793143-edfa-4521-a119-70b84517b5ab	c292e95f-7695-41cc-8d6c-0124e6b66ee8	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:52.95794+00
45576392-6aa4-4dad-a63e-cbd793ad7023	a7793143-edfa-4521-a119-70b84517b5ab	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề xuất đạt chuẩn LabOdc, phê duyệt mở tuyển.	2026-12-15 08:06:52.979426+00
51415420-5138-4750-91bf-218c50d29d38	a7793143-edfa-4521-a119-70b84517b5ab	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:53.000358+00
053824b8-1386-4a2b-872a-3e16abe9b252	974cfab8-d67f-4a26-b8f0-f18d798687a8	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:53.086801+00
e360db85-331f-4752-961a-be350a09278e	974cfab8-d67f-4a26-b8f0-f18d798687a8	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:53.106878+00
2884a316-f8c0-440d-b6c9-445f691af75f	974cfab8-d67f-4a26-b8f0-f18d798687a8	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề xuất đạt chuẩn LabOdc, phê duyệt mở tuyển.	2026-12-15 08:06:53.127615+00
e379b7b4-a31c-4705-b30d-1de802374ad0	974cfab8-d67f-4a26-b8f0-f18d798687a8	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:53.147902+00
a1035225-c0d5-445c-8452-7ee5910b5733	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:53.30298+00
8cbb3778-20d0-47f3-a78a-78bc80720cdf	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:53.325901+00
3782aecc-0564-4fb0-8156-33f9135b3709	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề xuất đạt chuẩn LabOdc, phê duyệt mở tuyển.	2026-12-15 08:06:53.351649+00
3577ec55-2024-4eac-a393-e856b39eff22	6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:53.375782+00
4a3f9beb-ab67-4e1b-a127-a9d8d8a0ef14	071f2f02-4998-466a-b0fd-0cc503837f22	00000000-0000-4000-8000-000000000003	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:53.598794+00
6a333617-905a-41bd-897a-7ddbd672be5b	071f2f02-4998-466a-b0fd-0cc503837f22	00000000-0000-4000-8000-000000000003	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:53.622387+00
7ab1d516-0d13-4fc4-8a9e-8116112612e1	f96bd626-bbd9-483c-af92-e421c4a7f4bc	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:53.647601+00
a34c49de-8871-40e9-b245-b8ad1353de96	f96bd626-bbd9-483c-af92-e421c4a7f4bc	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:53.676853+00
7869b829-44d2-4a4b-a838-d63150c1129e	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã đủ nhân sự triển khai.	2026-12-15 08:06:49.454318+00
45a18cea-8780-43cd-8361-6b2e2d06c712	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:49.488575+00
73762159-12ab-4d25-9e50-322a33c80623	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:49.908356+00
b1dd02aa-c08f-4e07-9fed-48ee6d6543ea	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:49.944408+00
20c2c580-7b68-4fcd-ad03-306ba0fff9cd	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề tài thực tiễn cao, duyệt triển khai.	2026-12-15 08:06:49.972029+00
f4dce80c-839a-4848-bd29-a7f9747f8661	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển.	2026-12-15 08:06:49.996279+00
922a17f0-8127-4cdb-aa08-b1aad8408355	40c50d02-5834-47d3-aa66-3a965efeab36	00000000-0000-4000-8000-000000000002	LAB_ADMIN	CLOSE_RECRUITMENT	PUBLISHED	RECRUITMENT_CLOSED	\N	Đã đủ nhân sự triển khai.	2026-12-15 08:06:51.23507+00
ba01d829-a019-4f7f-b562-a31e9b268109	40c50d02-5834-47d3-aa66-3a965efeab36	00000000-0000-4000-8000-000000000002	LAB_ADMIN	START_PROJECT_PROGRESS	RECRUITMENT_CLOSED	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:51.253641+00
d83fa120-4ef9-4893-8f1b-386ce559855e	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c292e95f-7695-41cc-8d6c-0124e6b66ee8	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:51.69897+00
8968762c-81e0-4a5c-b569-06ec0294056b	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c292e95f-7695-41cc-8d6c-0124e6b66ee8	ENTERPRISE	SUBMIT_PROPOSAL	DRAFT	SUBMITTED	\N	Doanh nghiệp gửi đề xuất dự án vào hàng đợi xét duyệt của Lab.	2026-12-15 08:06:51.719722+00
d3b25e56-581b-4da2-ba66-c8cf89a23071	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	00000000-0000-4000-8000-000000000002	LAB_ADMIN	APPROVE_PROPOSAL	SUBMITTED	APPROVED	\N	Đề tài thực tiễn cao, duyệt triển khai.	2026-12-15 08:06:51.740755+00
0399b9b5-6eff-4db0-815a-f8569b0d3d83	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	00000000-0000-4000-8000-000000000002	LAB_ADMIN	PUBLISH_PROJECT	APPROVED	PUBLISHED	\N	Công bố mở tuyển.	2026-12-15 08:06:51.76386+00
a67817a3-2b22-49dd-ad44-8bd089252955	41bc459e-6793-499e-bc22-6d7dac2b8588	c292e95f-7695-41cc-8d6c-0124e6b66ee8	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:53.704747+00
a0001db3-7102-42b9-af73-74b54af10f9f	9c01149f-f31c-4821-ad7e-1d1a41c169f7	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	ENTERPRISE	CREATE_DRAFT	\N	DRAFT	\N	Doanh nghiệp khởi tạo bản nháp đề xuất dự án.	2026-12-15 08:06:53.730481+00
\.


--
-- Data for Name: project_change_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_change_requests (id, code, project_id, project_code, project_title, company_name, enterprise_user_id, request_type, status, reason, impact_summary, proposed_deliverables, proposed_budget_amount, proposed_duration_weeks, proposed_max_team_size, financial_settlement_note, reviewed_by, review_note, reviewed_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: project_closure_dossiers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_closure_dossiers (id, dossier_code, project_id, project_code, project_title, project_status, enterprise_user_id, company_name, satisfaction_score, would_sponsor_again, feedback_summary, final_deliverable_archive_url, total_escrow_deposited_vnd, total_disbursed_702010_vnd, total_refunded_vnd, signed_off_by, signed_off_role, signed_off_at) FROM stdin;
2f87efb6-e496-457e-86fa-9f6bb665301f	CLS-ODC-2026-001	f1dce056-f4c3-44b0-ac82-91784fa89908	ODC-2026-001	Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH)	COMPLETED	00000000-0000-4000-8000-000000000003	Công ty CP Công nghệ Cảng & Logistics Sài Gòn (SGP Tech)	5	t	Nhóm sinh viên UTH và Mentor làm việc rất chuyên nghiệp, sản phẩm vượt kỳ vọng của SGP Tech.	https://github.com/uth-labodc/smartport/archive/refs/tags/v2.0.0.zip	60000000	60000000	0	00000000-0000-4000-8000-000000000003	ENTERPRISE	2026-12-15 08:06:43.02712+00
80030c76-e373-42d3-897e-f1f78d982464	CLS-ODC-2026-002	30fd31fa-8b0a-4461-92b2-4b2612ee4452	ODC-2026-002	Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare	COMPLETED	6c17049e-2284-453a-8d2f-88a344d9b8c8	Công ty TNHH Y tế Số Sài Gòn Care (SaigonCare HealthTech)	5	t	Hệ thống chạy ổn định, giao diện bệnh nhân rất dễ sử dụng, sẽ tiếp tục tài trợ giai đoạn 2.	https://github.com/uth-labodc/saigoncare/archive/refs/tags/v2.0.0.zip	54000000	54000000	0	6c17049e-2284-453a-8d2f-88a344d9b8c8	ENTERPRISE	2026-12-15 08:06:44.769725+00
4f8bf858-6dd4-4569-b8ad-21bfc1e94715	CLS-ODC-2026-003	db9805af-530d-4b40-9526-ac6babf1445e	ODC-2026-003	Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS)	COMPLETED	af388d18-fe06-4313-a804-a077e4aab2dd	Công ty CP Kho vận Thông minh Cát Lái (CatLai SmartWMS)	4	t	Tiến độ bàn giao đúng hạn, tài liệu vận hành chi tiết, nhóm phản hồi chỉnh sửa rất nhanh.	https://github.com/uth-labodc/smartwms/archive/refs/tags/v2.0.0.zip	52000000	52000000	0	af388d18-fe06-4313-a804-a077e4aab2dd	ENTERPRISE	2026-12-15 08:06:46.846252+00
618cc699-d2db-432d-ab43-bb849df1d37d	CLS-ODC-2026-004	4dee81bf-a8de-4094-81d6-74c0c8100443	ODC-2026-004	Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS	COMPLETED	f63e47d9-5d14-4c45-b520-e6d08c11385d	Công ty CP Giáo dục Công nghệ VietLearn (VietLearn EdTech)	5	t	Sản phẩm hoàn thiện rất tốt, sẵn sàng đưa vào phục vụ các khóa đào tạo ngay lập tức.	https://github.com/uth-labodc/vietlearn/archive/refs/tags/v2.0.0.zip	50000000	50000000	0	f63e47d9-5d14-4c45-b520-e6d08c11385d	ENTERPRISE	2026-12-15 08:06:48.826298+00
\.


--
-- Data for Name: project_milestones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_milestones (id, project_id, enterprise_user_id, title, description, amount, currency, order_code, status, deliverable_url, deliverable_note, submitted_by, submitted_at, accepted_by, accepted_at, revision_count, last_revision_note, refunded_at, refund_reason, created_at, updated_at) FROM stdin;
16b43a8b-1434-4e17-a67b-31e6cbb66599	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	Cột mốc 1 - Bàn giao MVP & CSDL	Bàn giao sản phẩm đợt 1 dự án Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS).	26000000	VND	900005	DISBURSED	https://github.com/uth-labodc/smartwms/releases/tag/v1.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 1.	349b9003-34d5-467d-bec6-5d8956f9784f	2026-12-15 08:06:46.302+00	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.324+00	0	\N	\N	\N	2026-12-15 08:06:46.201896+00	2026-12-15 08:06:46.328667+00
d099a3df-f323-421e-935e-3f78322ce4ee	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	Cột mốc 1 - Bàn giao MVP & CSDL	Bàn giao sản phẩm đợt 1 dự án Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH).	30000000	VND	900001	DISBURSED	https://github.com/uth-labodc/smartport/releases/tag/v1.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 1.	00000000-0000-4000-8000-000000000005	2026-12-15 08:06:42.667+00	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.697+00	0	\N	\N	\N	2026-12-15 08:06:42.55242+00	2026-12-15 08:06:42.699238+00
6bb3510f-da99-408f-b1ae-9373f85f17dc	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production	Bàn giao sản phẩm đợt 2 dự án Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS.	25000000	VND	900008	DISBURSED	https://github.com/uth-labodc/vietlearn/releases/tag/v2.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 2.	3593bbad-3412-468c-8bb9-f0883f983215	2026-12-15 08:06:48.681+00	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.708+00	0	\N	\N	\N	2026-12-15 08:06:48.636152+00	2026-12-15 08:06:48.709856+00
c59a11c6-56b5-4f87-af6b-626785faf504	f1dce056-f4c3-44b0-ac82-91784fa89908	00000000-0000-4000-8000-000000000003	Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production	Bàn giao sản phẩm đợt 2 dự án Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH).	30000000	VND	900002	DISBURSED	https://github.com/uth-labodc/smartport/releases/tag/v2.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 2.	00000000-0000-4000-8000-000000000005	2026-12-15 08:06:42.879+00	00000000-0000-4000-8000-000000000003	2026-12-15 08:06:42.894+00	0	\N	\N	\N	2026-12-15 08:06:42.839083+00	2026-12-15 08:06:42.896437+00
27805fa7-89cb-41c7-92dc-1cd46cd0fc49	db9805af-530d-4b40-9526-ac6babf1445e	af388d18-fe06-4313-a804-a077e4aab2dd	Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production	Bàn giao sản phẩm đợt 2 dự án Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS).	26000000	VND	900006	DISBURSED	https://github.com/uth-labodc/smartwms/releases/tag/v2.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 2.	349b9003-34d5-467d-bec6-5d8956f9784f	2026-12-15 08:06:46.663+00	af388d18-fe06-4313-a804-a077e4aab2dd	2026-12-15 08:06:46.701+00	0	\N	\N	\N	2026-12-15 08:06:46.582991+00	2026-12-15 08:06:46.703495+00
848a05c4-ab43-4dbc-b6ef-c332abccfd39	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	Cột mốc 1 - Bàn giao MVP & CSDL	Bàn giao sản phẩm đợt 1 dự án Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare.	27000000	VND	900003	DISBURSED	https://github.com/uth-labodc/saigoncare/releases/tag/v1.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 1.	9648bad2-83fa-4ed7-a29c-adc31aa24b82	2026-12-15 08:06:44.46+00	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.487+00	0	\N	\N	\N	2026-12-15 08:06:44.386788+00	2026-12-15 08:06:44.490112+00
8335486c-3b07-459f-8b6e-cef5a631ce6f	3d20c58f-e52f-45af-af34-4d3e43a152b4	00000000-0000-4000-8000-000000000008	Cột mốc 1 - Bàn giao Giai đoạn 1 (EVBUS)	Hoàn thiện kiến trúc cốt lõi và bản demo tính năng chính.	24000000	VND	900009	ESCROW_PAID	\N	\N	\N	\N	\N	\N	0	\N	\N	\N	2026-12-15 08:06:49.801518+00	2026-12-15 08:06:49.820581+00
5d6e8414-d454-42f5-918c-82544c998bcc	30fd31fa-8b0a-4461-92b2-4b2612ee4452	6c17049e-2284-453a-8d2f-88a344d9b8c8	Cột mốc 2 - Nghiệm thu tổng thể & Bàn giao Production	Bàn giao sản phẩm đợt 2 dự án Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare.	27000000	VND	900004	DISBURSED	https://github.com/uth-labodc/saigoncare/releases/tag/v2.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 2.	9648bad2-83fa-4ed7-a29c-adc31aa24b82	2026-12-15 08:06:44.633+00	6c17049e-2284-453a-8d2f-88a344d9b8c8	2026-12-15 08:06:44.649+00	0	\N	\N	\N	2026-12-15 08:06:44.60223+00	2026-12-15 08:06:44.651351+00
b0d2736f-63a3-4b8f-a58d-4f3db778074d	4dee81bf-a8de-4094-81d6-74c0c8100443	f63e47d9-5d14-4c45-b520-e6d08c11385d	Cột mốc 1 - Bàn giao MVP & CSDL	Bàn giao sản phẩm đợt 1 dự án Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS.	25000000	VND	900007	DISBURSED	https://github.com/uth-labodc/vietlearn/releases/tag/v1.0.0	Bàn giao mã nguồn, Docker Compose và tài liệu kiểm thử đợt 1.	3593bbad-3412-468c-8bb9-f0883f983215	2026-12-15 08:06:48.481+00	f63e47d9-5d14-4c45-b520-e6d08c11385d	2026-12-15 08:06:48.507+00	0	\N	\N	\N	2026-12-15 08:06:48.354721+00	2026-12-15 08:06:48.515298+00
ea612a7a-5e38-4a6d-9311-94d9fa50faa9	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	Cột mốc 1 - Bàn giao Giai đoạn 1 (SOLAR)	Hoàn thiện kiến trúc cốt lõi và bản demo tính năng chính.	22000000	VND	900010	ESCROW_PAID	\N	\N	\N	\N	\N	\N	0	\N	\N	\N	2026-12-15 08:06:50.693434+00	2026-12-15 08:06:50.706166+00
db55e728-ff3f-45d8-a690-b6984a0ae8fd	40c50d02-5834-47d3-aa66-3a965efeab36	286942d5-254f-47f0-9e55-b13142c01b4a	Cột mốc 1 - Bàn giao Giai đoạn 1 (OMNIPLUS)	Hoàn thiện kiến trúc cốt lõi và bản demo tính năng chính.	23000000	VND	900011	ESCROW_PAID	\N	\N	\N	\N	\N	\N	0	\N	\N	\N	2026-12-15 08:06:51.596723+00	2026-12-15 08:06:51.61342+00
67b1d05e-aba4-4f14-ad7d-3ffc76eaa331	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c292e95f-7695-41cc-8d6c-0124e6b66ee8	Cột mốc 1 - Bàn giao Giai đoạn 1 (EXPENSE)	Hoàn thiện kiến trúc cốt lõi và bản demo tính năng chính.	20000000	VND	900012	ESCROW_PAID	\N	\N	\N	\N	\N	\N	0	\N	\N	\N	2026-12-15 08:06:52.418988+00	2026-12-15 08:06:52.430874+00
\.


--
-- Data for Name: project_settlement_reports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_settlement_reports (id, project_id, milestone_id, reporting_week, completion_percentage, health_status, summary, blockers, evidence_url, submitted_by, submitted_role, review_status, reviewed_by, review_note, reviewed_at, created_at) FROM stdin;
\.


--
-- Data for Name: project_tasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_tasks (id, project_id, team_id, title, description, due_at, status, assignment_type, assigned_user_id, template_id, template_version, created_by, submissions, milestones, created_at, updated_at) FROM stdin;
52722e47-865d-4ff3-a2db-063c8c14c3f1	30fd31fa-8b0a-4461-92b2-4b2612ee4452	97f2c1f4-0f75-42cc-8171-10e528330ffc	Kiểm thử Bảo mật & Phân quyền Dữ liệu Bệnh án	Đảm bảo RBAC chặt chẽ giữa bệnh nhân, bác sĩ và lễ tân.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	TASK-PLAN	1.0.0-demo	37911fdd-86e9-49ae-91af-0327a50269c2	[{"id": "a6e7ff40-ba0a-43b9-acd3-e9344d38f9be", "content": "Pass toàn bộ 35 test case bảo mật và RBAC.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:44.120Z", "submittedBy": "b0ded0ca-daf9-47f2-9de0-a55f5fadc722", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:44.026564+00	2026-12-15 08:06:44.162539+00
c7801aa7-e4d0-47a4-a5b7-931a2eaa5eed	30fd31fa-8b0a-4461-92b2-4b2612ee4452	97f2c1f4-0f75-42cc-8171-10e528330ffc	Phân hệ Đặt lịch Khám & Quản lý Ca Bác sĩ	Chống trùng lịch hẹn và tự động phân bổ phòng khám.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	9648bad2-83fa-4ed7-a29c-adc31aa24b82	TASK-PLAN	1.0.0-demo	37911fdd-86e9-49ae-91af-0327a50269c2	[{"id": "25d8b44c-6b68-476b-a306-02a5ecb216ac", "content": "Hoàn thành module Booking với transaction locking PostgreSQL.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:43.794Z", "submittedBy": "9648bad2-83fa-4ed7-a29c-adc31aa24b82", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:43.702046+00	2026-12-15 08:06:43.835057+00
7a9c3842-ee36-4e89-afd6-4189d85e3c0c	f1dce056-f4c3-44b0-ac82-91784fa89908	860ece0a-851f-400f-91dd-df7ff171a153	Thiết kế CSDL Container Yard & API Đặt lịch eDO	Hoàn thiện 12 bảng CSDL và CRUD lịch xe đầu kéo.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	00000000-0000-4000-8000-000000000005	TASK-PLAN	1.0.0-demo	00000000-0000-4000-8000-000000000004	[{"id": "a19d3d94-9738-4a79-b188-d15e21a1a85a", "content": "PR #101: Hoàn tất schema PostgreSQL & 100% test API eDO.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:41.938Z", "submittedBy": "00000000-0000-4000-8000-000000000005", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:41.814998+00	2026-12-15 08:06:41.97531+00
ebf15b39-b5e8-4995-9292-ce8d73308fe0	db9805af-530d-4b40-9526-ac6babf1445e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	API Quét mã vạch QR & Đối soát Phiếu kiểm kê	Xử lý đồng thời nhiều phiên kiểm kê không xung đột.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	TASK-PLAN	1.0.0-demo	321d6433-e607-4667-a5f6-efc2883b4972	[{"id": "cb2a1030-3676-4fa0-87ef-2a0f1b4927f4", "content": "Pass kiểm thử tải 200 phiếu kiểm kê đồng thời.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:45.885Z", "submittedBy": "0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:45.771841+00	2026-12-15 08:06:45.929449+00
90a7ed29-3be0-46ec-9e92-9ed22e124850	f1dce056-f4c3-44b0-ac82-91784fa89908	860ece0a-851f-400f-91dd-df7ff171a153	Xây dựng Dashboard Điều độ Cổng Cảng (React)	Giao diện theo dõi hàng chờ xe container theo khung giờ.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	00000000-0000-4000-8000-000000000006	TASK-PLAN	1.0.0-demo	00000000-0000-4000-8000-000000000004	[{"id": "4f798d09-0da8-4f17-8556-21bb6a1c150a", "content": "Hoàn thành Dashboard realtime responsive desktop & tablet.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:42.105Z", "submittedBy": "00000000-0000-4000-8000-000000000006", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:42.007736+00	2026-12-15 08:06:42.133253+00
185ccf59-2801-47c5-9fda-d225e7b641df	db9805af-530d-4b40-9526-ac6babf1445e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	Dashboard Phân tích Vòng quay Hàng tồn kho	Biểu đồ trực quan theo nhóm hàng và kho bãi.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	795646db-0dd3-4dc3-a14f-c188d998884d	TASK-PLAN	1.0.0-demo	321d6433-e607-4667-a5f6-efc2883b4972	[{"id": "cec64420-cbbf-4e59-90bf-21ad3610955c", "content": "Đã tích hợp biểu đồ phân tích và bộ lọc đa tiêu chí.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:45.699Z", "submittedBy": "795646db-0dd3-4dc3-a14f-c188d998884d", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:45.587739+00	2026-12-15 08:06:45.739584+00
e1d73d3c-aec7-4453-bf5e-51e01909906b	30fd31fa-8b0a-4461-92b2-4b2612ee4452	97f2c1f4-0f75-42cc-8171-10e528330ffc	Cổng Tra cứu Kết quả Xét nghiệm & Đơn thuốc	Giao diện thân thiện cho bệnh nhân xem lịch sử khám.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	77fb863f-2546-475a-8c39-e836b7f33eb9	TASK-PLAN	1.0.0-demo	37911fdd-86e9-49ae-91af-0327a50269c2	[{"id": "1f37df7c-8edc-4894-9f9b-c26dae377d57", "content": "Đã bàn giao UI sạch, đạt chuẩn accessibility.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:43.961Z", "submittedBy": "77fb863f-2546-475a-8c39-e836b7f33eb9", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:43.8619+00	2026-12-15 08:06:43.995223+00
8cd2bda4-24d9-4ef4-95dd-11a645b977e5	f1dce056-f4c3-44b0-ac82-91784fa89908	860ece0a-851f-400f-91dd-df7ff171a153	Tích hợp PayOS Webhook HMAC & Biên lai điện tử	Tích hợp QR PayOS và kiểm tra chữ ký bảo mật idempotent.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	54fc58bc-af4e-4788-b084-b9c59bf23d90	TASK-PLAN	1.0.0-demo	00000000-0000-4000-8000-000000000004	[{"id": "16e3b49a-eed1-43ee-a502-4b9ccca5c8a3", "content": "Kiểm thử thành công webhook HMAC trên Sandbox.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:42.254Z", "submittedBy": "54fc58bc-af4e-4788-b084-b9c59bf23d90", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:42.157689+00	2026-12-15 08:06:42.300013+00
829b9435-a5eb-4200-adf9-0b2f1ffef77b	db9805af-530d-4b40-9526-ac6babf1445e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	Mô hình Sơ đồ Kệ kho & Nhập Xuất Tồn FIFO	Quản lý lô hàng, hạn sử dụng và vị trí bin trong kho.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	349b9003-34d5-467d-bec6-5d8956f9784f	TASK-PLAN	1.0.0-demo	321d6433-e607-4667-a5f6-efc2883b4972	[{"id": "0180e1bd-164a-46f5-b448-2dffa1986d88", "content": "Hoàn thiện thuật toán xuất kho FIFO/FEFO chính xác 100%.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:45.500Z", "submittedBy": "349b9003-34d5-467d-bec6-5d8956f9784f", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:45.386143+00	2026-12-15 08:06:45.551606+00
761e5d4e-cfee-4202-a78a-a38a998c6ca4	4dee81bf-a8de-4094-81d6-74c0c8100443	4f101ce9-4356-4eda-940e-8b79017a25a0	Giao diện Phòng thi Trực tuyến & Đồng hồ Đếm ngược	Tự động lưu đáp án mỗi 15 giây, chống mất bài khi rớt mạng.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	TASK-PLAN	1.0.0-demo	82e011a4-1303-4875-b474-9b0c4c055b72	[{"id": "4c179bee-6ffc-4142-a4c0-f2b9efaf2a53", "content": "Đã kiểm thử tính năng auto-save và nộp bài ổn định.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:47.889Z", "submittedBy": "5028831a-3ed5-4e5c-98e8-dbbd99bfdf34", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:47.766932+00	2026-12-15 08:06:47.914934+00
eb71dee9-f838-49c4-bac7-da86e19ba4ca	4dee81bf-a8de-4094-81d6-74c0c8100443	4f101ce9-4356-4eda-940e-8b79017a25a0	Ngân hàng Câu hỏi & Bộ sinh Đề thi Ngẫu nhiên	Phân loại độ khó, trộn đáp án và tính điểm tự động.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	3593bbad-3412-468c-8bb9-f0883f983215	TASK-PLAN	1.0.0-demo	82e011a4-1303-4875-b474-9b0c4c055b72	[{"id": "2167e062-0cad-444f-b8b1-883c951c61f8", "content": "Đã hoàn thành engine sinh đề hỗ trợ 10.000 câu hỏi.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:47.669Z", "submittedBy": "3593bbad-3412-468c-8bb9-f0883f983215", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:47.554105+00	2026-12-15 08:06:47.722592+00
65f10d0d-875a-469f-81d9-226808c8d18e	4dee81bf-a8de-4094-81d6-74c0c8100443	4f101ce9-4356-4eda-940e-8b79017a25a0	Cấp Chứng chỉ Số PDF & Trang Xác thực QR	Sinh chứng chỉ có mã tra cứu công khai chống làm giả.	2026-11-30T17:00:00.000Z	COMPLETED	INDIVIDUAL	2670a34f-b4a9-453f-b724-744ace4617c7	TASK-PLAN	1.0.0-demo	82e011a4-1303-4875-b474-9b0c4c055b72	[{"id": "671a8c90-d813-4061-97c7-6d8ad8765415", "content": "Hoàn thành tạo chứng chỉ và trang tra cứu công khai.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:48.046Z", "submittedBy": "2670a34f-b4a9-453f-b724-744ace4617c7", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:47.936716+00	2026-12-15 08:06:48.098488+00
7d9e7f84-cb09-4183-8c5a-ee252c428367	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c1769b3e-80e8-40f9-a501-91c25600f40c	Màn hình Chụp Hóa đơn & Nhập chứng từ trên Flutter	Nén ảnh, gắn danh mục chi phí và đính kèm chứng từ.	2026-12-28T17:00:00.000Z	SUBMITTED_FOR_REVIEW	INDIVIDUAL	125b6aff-c5db-4226-9f54-750dfd3811b2	TASK-PLAN	1.0.0-demo	4a305d5c-a900-42f4-8550-b2dca3605b83	[{"id": "e82406c9-db6a-4280-ace4-bc5fb4f57153", "content": "Đã hoàn thành màn hình chụp ảnh hóa đơn trên Flutter.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:52.302Z", "submittedBy": "125b6aff-c5db-4226-9f54-750dfd3811b2", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:52.246558+00	2026-12-15 08:06:52.303398+00
8edf106f-bd7c-424b-a2e7-0c82f17fbd1d	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8164c23b-576d-400c-bc5a-95c521469178	Module thu thập dữ liệu Inverter qua Modbus/MQTT	Chuẩn hóa dữ liệu kW, kWh, nhiệt độ biến tần.	2026-12-28T17:00:00.000Z	COMPLETED	INDIVIDUAL	e763994d-5756-4fdb-995a-802296ed99f2	TASK-PLAN	1.0.0-demo	2133001b-ccc0-4d98-be57-ee48528f00fc	[{"id": "b67868d7-5120-400d-a7fe-35a70c20cbfd", "content": "Đã kết nối thành công bộ giả lập 50 inverter liên tục 24h.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:50.483Z", "submittedBy": "e763994d-5756-4fdb-995a-802296ed99f2", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:50.420971+00	2026-12-15 08:06:50.508611+00
a57850c3-a4c2-4b39-b30f-644a04587d33	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8164c23b-576d-400c-bc5a-95c521469178	Biểu đồ Công suất phát điện theo Thời gian thực	So sánh sản lượng thực tế và dự báo bức xạ.	2026-12-28T17:00:00.000Z	SUBMITTED_FOR_REVIEW	INDIVIDUAL	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	TASK-PLAN	1.0.0-demo	2133001b-ccc0-4d98-be57-ee48528f00fc	[{"id": "6baf9b9f-0119-4ba2-aa90-93c78c225538", "content": "Đã đẩy PR #18 biểu đồ công suất theo ngày/tháng.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:50.591Z", "submittedBy": "4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:50.526625+00	2026-12-15 08:06:50.592763+00
48eef5fd-46bf-47ee-803b-7d415595f969	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c1769b3e-80e8-40f9-a501-91c25600f40c	Xuất Bảng kê Thanh quyết toán định dạng Excel/CSV	Tương thích phần mềm kế toán MISA.	2026-12-28T17:00:00.000Z	IN_PROGRESS	INDIVIDUAL	86d6409e-47f9-465b-9b51-c21c3c4be328	TASK-PLAN	1.0.0-demo	4a305d5c-a900-42f4-8550-b2dca3605b83	[]	[]	2026-12-15 08:06:52.325732+00	2026-12-15 08:06:52.377801+00
f5ebaf60-ccfd-484e-adba-a53611b17f8e	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	8164c23b-576d-400c-bc5a-95c521469178	Cảnh báo tự động khi Inverter ngắt kết nối > 5 phút	Gửi cảnh báo cho kỹ sư vận hành hiện trường.	2026-12-28T17:00:00.000Z	IN_PROGRESS	INDIVIDUAL	42be3486-9e99-4794-9f1d-61d8ee66804b	TASK-PLAN	1.0.0-demo	2133001b-ccc0-4d98-be57-ee48528f00fc	[]	[]	2026-12-15 08:06:50.613311+00	2026-12-15 08:06:50.652138+00
492b479e-e08f-45af-a84a-ed35c7cd722b	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	c1769b3e-80e8-40f9-a501-91c25600f40c	Luồng Đề nghị Tạm ứng & Phê duyệt 2 cấp	Hỗ trợ trưởng phòng duyệt và kế toán giải ngân.	2026-12-28T17:00:00.000Z	COMPLETED	INDIVIDUAL	d342c559-016f-4526-a143-37edf648deb1	TASK-PLAN	1.0.0-demo	4a305d5c-a900-42f4-8550-b2dca3605b83	[{"id": "5c584950-37cd-4a3c-920c-a972a3169d56", "content": "Đã hoàn thiện state machine duyệt chi và nhật ký kiểm toán.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:52.202Z", "submittedBy": "d342c559-016f-4526-a143-37edf648deb1", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:52.137398+00	2026-12-15 08:06:52.230438+00
5d108fcf-e125-4451-8bff-7248f5d40a3e	3d20c58f-e52f-45af-af34-4d3e43a152b4	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	Dựng Broker MQTT & API lưu trữ tọa độ GPS	Pipeline nhận gói tin GPS mỗi 5 giây.	2026-12-28T17:00:00.000Z	COMPLETED	INDIVIDUAL	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	TASK-PLAN	1.0.0-demo	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	[{"id": "3b7d3c8f-9a05-47df-9430-58e9e97177bc", "content": "Đã dựng Mosquitto Broker và NestJS chịu tải 500 msg/s.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:49.584Z", "submittedBy": "fef91cbf-a5df-4aa8-be3f-161a1b7b88ee", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:49.510491+00	2026-12-15 08:06:49.610992+00
26f0d310-1cb6-4b44-9c7f-219e451e470d	40c50d02-5834-47d3-aa66-3a965efeab36	9b1cf39e-7661-402a-96a5-f4737a372b08	Đối soát Phí sàn & Công nợ COD theo Tuần	Tự động khớp đối soát tiền về tài khoản ngân hàng.	2026-12-28T17:00:00.000Z	IN_PROGRESS	INDIVIDUAL	a1c951f1-5f69-4c92-914f-544716bb7db0	TASK-PLAN	1.0.0-demo	ea300cea-795f-4e38-9c4d-d745777eede6	[]	[]	2026-12-15 08:06:51.48456+00	2026-12-15 08:06:51.537832+00
e83465bd-02dc-4fc2-9efb-45bbf16863b4	3d20c58f-e52f-45af-af34-4d3e43a152b4	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	Màn hình bản đồ theo dõi xe buýt & mức pin (Flutter)	Hiển thị marker xe buýt điện realtime.	2026-12-28T17:00:00.000Z	SUBMITTED_FOR_REVIEW	INDIVIDUAL	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	TASK-PLAN	1.0.0-demo	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	[{"id": "6f5bbebd-68e2-499c-8153-6d6c352c98e3", "content": "Hoàn thiện UI bản đồ OpenStreetMap trên Flutter, mời thầy review PR #42.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:49.689Z", "submittedBy": "21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:49.630647+00	2026-12-15 08:06:49.691587+00
090c30ce-287b-4aac-bcd2-b2c86f83c8bd	3d20c58f-e52f-45af-af34-4d3e43a152b4	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	Báo cáo hiệu suất tiêu thụ điện kWh/km theo tuyến	Tổng hợp biểu đồ theo khung giờ cao điểm.	2026-12-28T17:00:00.000Z	IN_PROGRESS	INDIVIDUAL	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	TASK-PLAN	1.0.0-demo	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	[]	[]	2026-12-15 08:06:49.711842+00	2026-12-15 08:06:49.752671+00
656bd27e-0993-446c-a42d-dd96a24a35cc	40c50d02-5834-47d3-aa66-3a965efeab36	9b1cf39e-7661-402a-96a5-f4737a372b08	Cơ chế Khóa tồn kho chống Overselling bằng PostgreSQL	Đảm bảo trừ kho nguyên tử khi có đơn đồng thời.	2026-12-28T17:00:00.000Z	COMPLETED	INDIVIDUAL	c0c0fddf-534e-4a25-9237-1bf97b2091d8	TASK-PLAN	1.0.0-demo	ea300cea-795f-4e38-9c4d-d745777eede6	[{"id": "3951eb31-71ad-4dc0-93d1-0fa3a7fc3d57", "content": "Hoàn tất test đồng thời 100 đơn/giây không sai lệch tồn kho.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:51.346Z", "submittedBy": "c0c0fddf-534e-4a25-9237-1bf97b2091d8", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:51.2795+00	2026-12-15 08:06:51.370688+00
41fe5399-860d-466d-84cd-1dbaabda702c	40c50d02-5834-47d3-aa66-3a965efeab36	9b1cf39e-7661-402a-96a5-f4737a372b08	Màn hình Quản lý Đơn hàng Tập trung & In Phiếu giao	Lọc theo sàn, trạng thái vận chuyển và in hàng loạt.	2026-12-28T17:00:00.000Z	SUBMITTED_FOR_REVIEW	INDIVIDUAL	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	TASK-PLAN	1.0.0-demo	ea300cea-795f-4e38-9c4d-d745777eede6	[{"id": "c64b014a-3d99-42c2-b235-8117570ba2c3", "content": "Hoàn thiện màn hình danh sách đơn và xuất phiếu giao PDF.", "version": 1, "templateId": "TASK-PLAN", "submittedAt": "2026-12-15T08:06:51.462Z", "submittedBy": "2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a", "templateVersion": "1.0.0-demo"}]	[]	2026-12-15 08:06:51.390441+00	2026-12-15 08:06:51.464588+00
\.


--
-- Data for Name: project_teams; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_teams (id, project_id, status, created_by, members, created_at, updated_at) FROM stdin;
860ece0a-851f-400f-91dd-df7ff171a153	f1dce056-f4c3-44b0-ac82-91784fa89908	ACTIVE	00000000-0000-4000-8000-000000000004	[{"role": "LEADER", "userId": "00000000-0000-4000-8000-000000000005", "joinedAt": "2026-12-15T08:06:41.557Z", "applicationId": "ebad1842-b0f7-4955-919d-4078bead71d3"}, {"role": "MEMBER", "userId": "00000000-0000-4000-8000-000000000006", "joinedAt": "2026-12-15T08:06:41.560Z", "applicationId": "a5be160b-be59-4089-8646-01803666635e"}, {"role": "MEMBER", "userId": "54fc58bc-af4e-4788-b084-b9c59bf23d90", "joinedAt": "2026-12-15T08:06:41.589Z", "applicationId": "b8e31e80-b797-4c36-a234-79ced1ef4764"}]	2026-12-15 08:06:41.59988+00	2026-12-15 08:06:41.691006+00
97f2c1f4-0f75-42cc-8171-10e528330ffc	30fd31fa-8b0a-4461-92b2-4b2612ee4452	ACTIVE	37911fdd-86e9-49ae-91af-0327a50269c2	[{"role": "LEADER", "userId": "9648bad2-83fa-4ed7-a29c-adc31aa24b82", "joinedAt": "2026-12-15T08:06:43.536Z", "applicationId": "d13e72c9-d0b0-4688-800b-42156a0da8b8"}, {"role": "MEMBER", "userId": "77fb863f-2546-475a-8c39-e836b7f33eb9", "joinedAt": "2026-12-15T08:06:43.538Z", "applicationId": "03c8a6c6-8903-4a98-b6a3-ccc7cd820f9c"}, {"role": "MEMBER", "userId": "b0ded0ca-daf9-47f2-9de0-a55f5fadc722", "joinedAt": "2026-12-15T08:06:43.539Z", "applicationId": "90527d88-746c-4c5b-8122-2894654aefcf"}]	2026-12-15 08:06:43.55029+00	2026-12-15 08:06:43.620775+00
9e07fbaf-1193-45c6-8040-d1ba636b7abd	db9805af-530d-4b40-9526-ac6babf1445e	ACTIVE	321d6433-e607-4667-a5f6-efc2883b4972	[{"role": "LEADER", "userId": "349b9003-34d5-467d-bec6-5d8956f9784f", "joinedAt": "2026-12-15T08:06:45.201Z", "applicationId": "081cd042-1ec3-450f-a475-5067199f497b"}, {"role": "MEMBER", "userId": "795646db-0dd3-4dc3-a14f-c188d998884d", "joinedAt": "2026-12-15T08:06:45.202Z", "applicationId": "3b856523-5480-4239-a66f-6a410e7e1c52"}, {"role": "MEMBER", "userId": "0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439", "joinedAt": "2026-12-15T08:06:45.201Z", "applicationId": "73166021-981b-47aa-90cf-c45445512d08"}]	2026-12-15 08:06:45.212666+00	2026-12-15 08:06:45.258641+00
4f101ce9-4356-4eda-940e-8b79017a25a0	4dee81bf-a8de-4094-81d6-74c0c8100443	ACTIVE	82e011a4-1303-4875-b474-9b0c4c055b72	[{"role": "LEADER", "userId": "3593bbad-3412-468c-8bb9-f0883f983215", "joinedAt": "2026-12-15T08:06:47.380Z", "applicationId": "0f1589db-3488-468a-b42f-6d9e44a65ec5"}, {"role": "MEMBER", "userId": "5028831a-3ed5-4e5c-98e8-dbbd99bfdf34", "joinedAt": "2026-12-15T08:06:47.380Z", "applicationId": "1efd572f-7a43-4fdf-bd77-c253a6b4d981"}, {"role": "MEMBER", "userId": "2670a34f-b4a9-453f-b724-744ace4617c7", "joinedAt": "2026-12-15T08:06:47.380Z", "applicationId": "6770c364-709f-4bd7-a0af-ab0ce6285b80"}]	2026-12-15 08:06:47.384993+00	2026-12-15 08:06:47.428645+00
fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	3d20c58f-e52f-45af-af34-4d3e43a152b4	ACTIVE	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	[{"role": "LEADER", "userId": "fef91cbf-a5df-4aa8-be3f-161a1b7b88ee", "joinedAt": "2026-12-15T08:06:49.338Z", "applicationId": "d06ff020-dd1e-4ef8-b79f-7ea7927a0f8d"}, {"role": "MEMBER", "userId": "21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c", "joinedAt": "2026-12-15T08:06:49.338Z", "applicationId": "16f0cef4-1734-4564-b339-3dac09f02119"}, {"role": "MEMBER", "userId": "e2f2b52e-d4ae-461f-ba43-4dfd9212603e", "joinedAt": "2026-12-15T08:06:49.339Z", "applicationId": "f817ac81-49bb-449c-8a56-2b78ec0ef36e"}]	2026-12-15 08:06:49.348658+00	2026-12-15 08:06:49.416046+00
8164c23b-576d-400c-bc5a-95c521469178	b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	ACTIVE	2133001b-ccc0-4d98-be57-ee48528f00fc	[{"role": "LEADER", "userId": "e763994d-5756-4fdb-995a-802296ed99f2", "joinedAt": "2026-12-15T08:06:50.327Z", "applicationId": "75c80be7-ddaf-4245-9c79-1497a9d4a537"}, {"role": "MEMBER", "userId": "4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5", "joinedAt": "2026-12-15T08:06:50.328Z", "applicationId": "28607649-91e8-46c5-87b4-cfdccf0101ea"}, {"role": "MEMBER", "userId": "42be3486-9e99-4794-9f1d-61d8ee66804b", "joinedAt": "2026-12-15T08:06:50.328Z", "applicationId": "8b9935e8-5ff7-4f52-867d-35cb49ee82df"}]	2026-12-15 08:06:50.332144+00	2026-12-15 08:06:50.369175+00
9b1cf39e-7661-402a-96a5-f4737a372b08	40c50d02-5834-47d3-aa66-3a965efeab36	ACTIVE	ea300cea-795f-4e38-9c4d-d745777eede6	[{"role": "LEADER", "userId": "c0c0fddf-534e-4a25-9237-1bf97b2091d8", "joinedAt": "2026-12-15T08:06:51.141Z", "applicationId": "5965ccf4-41bd-4829-8392-c6cfb4e9139e"}, {"role": "MEMBER", "userId": "2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a", "joinedAt": "2026-12-15T08:06:51.141Z", "applicationId": "5c964be6-ba14-4a15-bc33-05c0f1a1c056"}, {"role": "MEMBER", "userId": "a1c951f1-5f69-4c92-914f-544716bb7db0", "joinedAt": "2026-12-15T08:06:51.141Z", "applicationId": "fd4bf3b2-749f-41d5-84ef-03bfd11aed6e"}]	2026-12-15 08:06:51.149271+00	2026-12-15 08:06:51.20058+00
c1769b3e-80e8-40f9-a501-91c25600f40c	35829aeb-9ccf-4ed7-b23f-130730ca8f0b	ACTIVE	4a305d5c-a900-42f4-8550-b2dca3605b83	[{"role": "LEADER", "userId": "d342c559-016f-4526-a143-37edf648deb1", "joinedAt": "2026-12-15T08:06:52.042Z", "applicationId": "515afa2b-2b76-4238-a8c2-0730562a3754"}, {"role": "MEMBER", "userId": "125b6aff-c5db-4226-9f54-750dfd3811b2", "joinedAt": "2026-12-15T08:06:52.042Z", "applicationId": "202a6eb4-bced-4bee-b26a-f35b16305f8f"}, {"role": "MEMBER", "userId": "86d6409e-47f9-465b-9b51-c21c3c4be328", "joinedAt": "2026-12-15T08:06:52.042Z", "applicationId": "84eeb78b-a440-40b5-80f9-e31373e966cf"}]	2026-12-15 08:06:52.045782+00	2026-12-15 08:06:52.083925+00
\.


--
-- Data for Name: projects; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.projects (id, code, enterprise_id, company_name, owner_user_id, title, summary, description, deliverables, required_skills, min_team_size, max_team_size, duration_weeks, budget_amount, requires_interview, currency, attachment_url, status, reason_code, review_note, registration_open_at, registration_close_at, submitted_at, approved_by, approved_at, published_at, created_at, updated_at) FROM stdin;
f1dce056-f4c3-44b0-ac82-91784fa89908	ODC-2026-001	1efb770d-d7f4-4259-bc09-f3646b3340c8	Công ty CP Công nghệ Cảng & Logistics Sài Gòn (SGP Tech)	00000000-0000-4000-8000-000000000003	Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH)	Số hóa quy trình đặt lịch xe đầu kéo vào cảng, theo dõi bãi container và đối soát lệnh eDO.	Xây dựng Backend NestJS + PostgreSQL, Web Dashboard cho điều độ viên cảng và tích hợp thanh toán PayOS.	Mã nguồn Backend/Frontend, Docker Compose, tài liệu Swagger và bộ test E2E.	["NestJS", "React", "PostgreSQL", "Docker"]	2	5	10	60000000	f	VND	\N	COMPLETED	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:41.142+00	2027-06-30 23:59:59+00	2026-12-15 08:06:41.098+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:41.121+00	2026-12-15 08:06:41.142+00	2026-12-15 08:06:41.069294+00	2026-12-15 08:06:42.922336+00
30fd31fa-8b0a-4461-92b2-4b2612ee4452	ODC-2026-002	60c8626c-4750-41cb-8b0b-d66a78480de3	Công ty TNHH Y tế Số Sài Gòn Care (SaigonCare HealthTech)	6c17049e-2284-453a-8d2f-88a344d9b8c8	Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare	Cho phép bệnh nhân đặt lịch khám trực tuyến, tra cứu kết quả xét nghiệm và nhắc lịch tái khám.	Phát triển Web Portal bệnh nhân, trang điều phối bác sĩ và API bảo mật phân quyền dữ liệu y tế.	Web Portal React, API NestJS, cơ chế mã hóa dữ liệu nhạy cảm và hướng dẫn vận hành.	["React", "NestJS", "PostgreSQL", "TypeScript"]	2	5	10	54000000	f	VND	\N	COMPLETED	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:43.109+00	2027-06-30 23:59:59+00	2026-12-15 08:06:43.063+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:43.087+00	2026-12-15 08:06:43.109+00	2026-12-15 08:06:43.047541+00	2026-12-15 08:06:44.677965+00
db9805af-530d-4b40-9526-ac6babf1445e	ODC-2026-003	009afb9a-ce6f-4830-be10-e5aa819f852a	Công ty CP Kho vận Thông minh Cát Lái (CatLai SmartWMS)	af388d18-fe06-4313-a804-a077e4aab2dd	Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS)	Số hóa nhập xuất tồn kho ngoại quan theo vị trí kệ, quét QR kiểm kê và cảnh báo hàng tồn lâu ngày.	Xây dựng ứng dụng quản trị kho hàng đa chi nhánh, báo cáo nhập xuất tồn và API kết nối máy quét mã vạch.	Backend NestJS, Web Admin React, module xuất báo cáo Excel/PDF và Docker stack.	["NestJS", "React", "PostgreSQL", "Python"]	2	5	10	52000000	f	VND	\N	COMPLETED	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:44.876+00	2027-06-30 23:59:59+00	2026-12-15 08:06:44.821+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:44.85+00	2026-12-15 08:06:44.876+00	2026-12-15 08:06:44.796291+00	2026-12-15 08:06:46.749619+00
4dee81bf-a8de-4094-81d6-74c0c8100443	ODC-2026-004	ee2b7e44-5639-4c4e-bc20-20df74ec3bde	Công ty CP Giáo dục Công nghệ VietLearn (VietLearn EdTech)	f63e47d9-5d14-4c45-b520-e6d08c11385d	Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS	Hỗ trợ ngân hàng câu hỏi trắc nghiệm, trộn đề chống gian lận và cấp chứng chỉ PDF kèm mã QR xác thực.	Phát triển hệ thống LMS nhẹ, chịu tải cao cho các kỳ thi đầu vào doanh nghiệp và trung tâm đào tạo.	Web LMS React, Backend NestJS, Docker Compose Production và báo cáo kiểm thử chịu tải.	["Node.js", "React", "PostgreSQL", "Docker"]	2	5	10	50000000	f	VND	\N	COMPLETED	\N	Bắt đầu triển khai thực tế.	2026-12-15 08:06:46.959+00	2027-06-30 23:59:59+00	2026-12-15 08:06:46.894+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:46.92+00	2026-12-15 08:06:46.959+00	2026-12-15 08:06:46.872991+00	2026-12-15 08:06:48.736505+00
3d20c58f-e52f-45af-af34-4d3e43a152b4	ODC-2026-005	32c20762-c25f-432b-89ff-992c6bfefcb4	Công ty TNHH Giải pháp Giao thông Thông minh Việt Nam (VietITS)	00000000-0000-4000-8000-000000000008	Hệ thống Giám sát Hành trình & Tối ưu Lộ trình Đội xe Bus Điện	Theo dõi vị trí GPS thời gian thực, dự báo mức pin và cảnh báo lệch tuyến cho xe buýt điện đô thị.	Dịch vụ thu nhận telemetry MQTT/WebSocket, bản đồ giám sát trực tuyến và ứng dụng tài xế Flutter.	Backend Telemetry API, Bản đồ giám sát Web, Ứng dụng Flutter tài xế.	["Flutter", "NestJS", "PostgreSQL", "MQTT", "Docker"]	2	4	12	48000000	f	VND	\N	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:48.931+00	2027-06-30 23:59:59+00	2026-12-15 08:06:48.887+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:48.908+00	2026-12-15 08:06:48.931+00	2026-12-15 08:06:48.866654+00	2026-12-15 08:06:49.473749+00
b69bd3bf-a18b-4c31-9e9b-372d5c27cef0	ODC-2026-006	1247ada0-e1a9-4424-8d1b-91296b265f5d	Công ty CP Năng lượng Mặt trời Mekong (SolarMekong IoT)	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	Hệ thống Giám sát Sản lượng Điện Mặt trời Áp mái & Cảnh báo Inverter	Thu thập dữ liệu công suất phát điện từ biến tần, phát hiện sụt giảm hiệu suất và cảnh báo sự cố tức thời.	Web Dashboard theo dõi 50+ nhà máy điện mặt trời, cảnh báo qua Telegram/Email và báo cáo sản lượng tháng.	API SCADA IoT, Web Dashboard React, module cảnh báo tự động.	["NestJS", "React", "PostgreSQL", "MQTT", "Docker"]	2	4	12	44000000	f	VND	\N	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:49.986+00	2027-06-30 23:59:59+00	2026-12-15 08:06:49.924+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:49.961+00	2026-12-15 08:06:49.986+00	2026-12-15 08:06:49.899696+00	2026-12-15 08:06:50.40404+00
40c50d02-5834-47d3-aa66-3a965efeab36	ODC-2026-007	048b7fb3-bafb-4d31-a1e7-3d8d2e8d85f9	Công ty TNHH Bán lẻ Đa kênh OmniPlus (OmniPlus Commerce)	286942d5-254f-47f0-9e55-b13142c01b4a	Cổng Đồng bộ Tồn kho Đa sàn TMĐT & Quản lý Đơn hàng OmniPlus	Đồng bộ tồn kho tức thời giữa Shopee, Lazada, TikTok Shop và hệ thống POS cửa hàng vật lý.	Xây dựng bộ kết nối webhook đơn hàng, chống bán âm kho (overselling) và bảng đối soát doanh thu.	Backend Sync Engine, Web Quản lý Đơn hàng, tài liệu API tích hợp.	["Node.js", "React", "PostgreSQL", "Redis"]	2	4	12	46000000	f	VND	\N	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:50.812+00	2027-06-30 23:59:59+00	2026-12-15 08:06:50.777+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:50.794+00	2026-12-15 08:06:50.812+00	2026-12-15 08:06:50.76371+00	2026-12-15 08:06:51.247215+00
35829aeb-9ccf-4ed7-b23f-130730ca8f0b	ODC-2026-008	7c016ee1-4dbc-493a-9183-532eaa5d450b	Công ty CP Công nghệ Tài chính Bến Thành (BenThanh FinTech)	c292e95f-7695-41cc-8d6c-0124e6b66ee8	Ứng dụng Quản lý Chi phí Công tác & Duyệt Tạm ứng Doanh nghiệp	Chụp hóa đơn OCR tự động trích xuất số tiền, luồng duyệt nhiều cấp và xuất bảng kê kế toán.	Ứng dụng di động Flutter cho nhân viên, Web duyệt chi cho trưởng bộ phận và kế toán.	App Flutter, Web Kế toán, Backend NestJS + OCR service.	["Flutter", "React", "NestJS", "PostgreSQL"]	2	4	12	40000000	f	VND	\N	IN_PROGRESS	\N	Khởi động triển khai dự án.	2026-12-15 08:06:51.752+00	2027-06-30 23:59:59+00	2026-12-15 08:06:51.712+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:51.73+00	2026-12-15 08:06:51.752+00	2026-12-15 08:06:51.693526+00	2026-12-15 08:06:52.120255+00
7b701634-f829-4c52-b43d-f4379ee6054a	ODC-2026-009	32c20762-c25f-432b-89ff-992c6bfefcb4	Công ty TNHH Giải pháp Giao thông Thông minh Việt Nam (VietITS)	00000000-0000-4000-8000-000000000008	Ứng dụng Mobile Đặt lịch Bảo dưỡng & Theo dõi Sức khỏe Phương tiện	Giúp chủ xe đặt lịch bảo dưỡng định kỳ, lưu sổ lịch sử sửa chữa điện tử và nhắc đăng kiểm.	Phát triển App Flutter cho khách hàng, Web quản lý xưởng dịch vụ và Backend NestJS.	App Flutter, Web Admin xưởng, Backend API & tài liệu triển khai.	["Flutter", "React", "NestJS", "PostgreSQL"]	2	4	10	36000000	t	VND	\N	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:52.639+00	2027-06-30 23:59:59+00	2026-12-15 08:06:52.547+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:52.581+00	2026-12-15 08:06:52.639+00	2026-12-15 08:06:52.525527+00	2026-12-15 08:06:52.643057+00
a7793143-edfa-4521-a119-70b84517b5ab	ODC-2026-010	7c016ee1-4dbc-493a-9183-532eaa5d450b	Công ty CP Công nghệ Tài chính Bến Thành (BenThanh FinTech)	c292e95f-7695-41cc-8d6c-0124e6b66ee8	Cổng Đối soát Hóa đơn Điện tử & Phân tích Dòng tiền Doanh nghiệp	Tự động đọc XML/PDF hóa đơn điện tử, đối chiếu công nợ phải thu/phải trả và cảnh báo dòng tiền.	Xây dựng Web App React + NestJS + PostgreSQL cho phép kế toán tải lên lô hóa đơn và xuất báo cáo.	Hệ thống Web hoàn chỉnh, API xử lý XML hóa đơn và tài liệu hướng dẫn.	["React", "TypeScript", "NestJS", "PostgreSQL"]	2	4	10	42000000	f	VND	\N	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:52.991+00	2027-06-30 23:59:59+00	2026-12-15 08:06:52.943+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:52.97+00	2026-12-15 08:06:52.991+00	2026-12-15 08:06:52.922846+00	2026-12-15 08:06:52.993462+00
974cfab8-d67f-4a26-b8f0-f18d798687a8	ODC-2026-011	60c8626c-4750-41cb-8b0b-d66a78480de3	Công ty TNHH Y tế Số Sài Gòn Care (SaigonCare HealthTech)	6c17049e-2284-453a-8d2f-88a344d9b8c8	Trợ lý AI Hỏi đáp Hướng dẫn Sử dụng Thuốc & Tương tác Dược phẩm	Tra cứu thông tin hoạt chất, cảnh báo tương tác thuốc và hỗ trợ dược sĩ tư vấn nhanh.	Kết hợp cơ sở dữ liệu dược điển Việt Nam, tìm kiếm ngữ nghĩa và giao diện tra cứu nhanh cho nhà thuốc.	API tra cứu dược phẩm, Web App dược sĩ và bộ dữ liệu kiểm thử.	["Python", "React", "PostgreSQL", "Docker"]	2	4	10	45000000	t	VND	\N	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:53.138+00	2027-06-30 23:59:59+00	2026-12-15 08:06:53.098+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:53.118+00	2026-12-15 08:06:53.138+00	2026-12-15 08:06:53.08062+00	2026-12-15 08:06:53.141377+00
6be9d092-5c6f-4340-be1f-4ca2fa0b1b01	ODC-2026-012	009afb9a-ce6f-4830-be10-e5aa819f852a	Công ty CP Kho vận Thông minh Cát Lái (CatLai SmartWMS)	af388d18-fe06-4313-a804-a077e4aab2dd	Hệ thống Theo dõi Điều phối Xe Đầu kéo & Bãi Container Rỗng	Tối ưu ghép chuyến hai chiều giúp giảm tỷ lệ xe chạy rỗng và theo dõi trạng thái container depot.	Xây dựng nền tảng kết nối nhà xe và depot, quản lý lệnh cấp rỗng và tính cước vận chuyển tự động.	Web Điều phối, Backend NestJS, bản đồ tuyến vận tải.	["NestJS", "React", "PostgreSQL", "TypeScript"]	2	4	10	38000000	f	VND	\N	PUBLISHED	\N	Đang mở nhận hồ sơ sinh viên UTH.	2026-12-15 08:06:53.366+00	2027-06-30 23:59:59+00	2026-12-15 08:06:53.315+00	00000000-0000-4000-8000-000000000002	2026-12-15 08:06:53.342+00	2026-12-15 08:06:53.366+00	2026-12-15 08:06:53.297939+00	2026-12-15 08:06:53.367851+00
071f2f02-4998-466a-b0fd-0cc503837f22	ODC-2026-013	1efb770d-d7f4-4259-bc09-f3646b3340c8	Công ty CP Công nghệ Cảng & Logistics Sài Gòn (SGP Tech)	00000000-0000-4000-8000-000000000003	Hệ thống AI Nhận diện Biển số & Điều tiết Bãi đỗ xe Thông minh UTH	Tự động nhận diện biển số xe ra vào khuôn viên trường, thống kê chỗ trống và thanh toán không tiền mặt.	Kết hợp mô hình OCR biển số, camera IP RTSP, Backend NestJS quản lý vé tháng và giao diện bảo vệ.	Module nhận diện biển số, Backend quản lý bãi xe, Dashboard giám sát.	["Python", "NestJS", "React", "Docker"]	3	5	12	55000000	t	VND	\N	SUBMITTED	\N	\N	\N	\N	2026-12-15 08:06:53.614+00	\N	\N	\N	2026-12-15 08:06:53.578353+00	2026-12-15 08:06:53.615832+00
f96bd626-bbd9-483c-af92-e421c4a7f4bc	ODC-2026-014	ee2b7e44-5639-4c4e-bc20-20df74ec3bde	Công ty CP Giáo dục Công nghệ VietLearn (VietLearn EdTech)	f63e47d9-5d14-4c45-b520-e6d08c11385d	Hệ thống Gợi ý Lộ trình Học tập Cá nhân hóa bằng AI cho Sinh viên	Phân tích kỹ năng hiện có và mục tiêu nghề nghiệp để gợi ý môn học, dự án LabOdc và tài liệu phù hợp.	Xây dựng recommendation engine, hồ sơ năng lực trực quan và tích hợp dữ liệu dự án thực tế.	Recommendation API, Web Portal sinh viên và báo cáo đánh giá độ chính xác.	["Python", "TypeScript", "React", "PostgreSQL"]	3	5	12	34000000	f	VND	\N	SUBMITTED	\N	\N	\N	\N	2026-12-15 08:06:53.665+00	\N	\N	\N	2026-12-15 08:06:53.640775+00	2026-12-15 08:06:53.667501+00
41bc459e-6793-499e-bc22-6d7dac2b8588	ODC-2026-015	7c016ee1-4dbc-493a-9183-532eaa5d450b	Công ty CP Công nghệ Tài chính Bến Thành (BenThanh FinTech)	c292e95f-7695-41cc-8d6c-0124e6b66ee8	Dashboard Phân tích Chuỗi cung ứng Lạnh (Cold Chain IoT)	Theo dõi nhiệt độ, độ ẩm container lạnh theo thời gian thực và cảnh báo ngưỡng an toàn thực phẩm.	Bản nháp đề xuất dự án cho đợt tuyển sinh viên học kỳ tiếp theo.	Web Dashboard IoT, hệ thống cảnh báo email/SMS và báo cáo nhật ký nhiệt độ.	["React", "Node.js", "PostgreSQL"]	2	4	10	30000000	f	VND	\N	DRAFT	\N	\N	\N	\N	\N	\N	\N	\N	2026-12-15 08:06:53.698611+00	2026-12-15 08:06:53.698611+00
9c01149f-f31c-4821-ad7e-1d1a41c169f7	ODC-2026-016	1247ada0-e1a9-4424-8d1b-91296b265f5d	Công ty CP Năng lượng Mặt trời Mekong (SolarMekong IoT)	8f0d2b08-c82f-4d2a-8f90-d25634ab138e	Cổng Giao dịch Tín chỉ Carbon & Báo cáo ESG Doanh nghiệp	Tính toán lượng phát thải CO2 tiết kiệm từ năng lượng tái tạo và xuất báo cáo ESG định kỳ.	Đang hoàn thiện chi tiết tiêu chí kỹ thuật trước khi gửi Lab thẩm định.	Web ESG Reporting, API tính toán phát thải và tài liệu kiểm toán.	["TypeScript", "NestJS", "React", "PostgreSQL"]	2	4	10	48000000	f	VND	\N	DRAFT	\N	\N	\N	\N	\N	\N	\N	\N	2026-12-15 08:06:53.723131+00	2026-12-15 08:06:53.723131+00
\.


--
-- Data for Name: report_state_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.report_state_events (id, report_id, actor_user_id, action, from_status, to_status, note, created_at) FROM stdin;
9d0bf58b-8aaa-4977-b5d0-1601a6859a7b	4986a435-7b1a-4f3d-b24a-f82e56f90c9f	00000000-0000-4000-8000-000000000005	CREATED	\N	DRAFT	\N	2026-12-15 08:06:42.338351+00
91c96723-56b9-4a6a-9f69-831b32d921ea	4986a435-7b1a-4f3d-b24a-f82e56f90c9f	00000000-0000-4000-8000-000000000005	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:42.369302+00
818a5b66-ce6d-4ecf-932c-3cebcb442fd5	4986a435-7b1a-4f3d-b24a-f82e56f90c9f	00000000-0000-4000-8000-000000000004	REVIEW_STARTED	SUBMITTED	IN_REVIEW	\N	2026-12-15 08:06:42.392347+00
57c073dc-f165-425f-9a30-3ed9b1ef573e	4986a435-7b1a-4f3d-b24a-f82e56f90c9f	00000000-0000-4000-8000-000000000004	APPROVED	IN_REVIEW	APPROVED	\N	2026-12-15 08:06:42.420007+00
ea058b6f-da57-4544-9e75-45177d2f770f	eee73faf-e1a6-4221-a69f-ed5ee77961ef	9648bad2-83fa-4ed7-a29c-adc31aa24b82	CREATED	\N	DRAFT	\N	2026-12-15 08:06:44.194011+00
6b2ffab6-a433-4867-a0c4-85d6af895e0f	eee73faf-e1a6-4221-a69f-ed5ee77961ef	9648bad2-83fa-4ed7-a29c-adc31aa24b82	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:44.222251+00
17b5a416-53f6-4c68-9e83-d5f54a230514	eee73faf-e1a6-4221-a69f-ed5ee77961ef	37911fdd-86e9-49ae-91af-0327a50269c2	REVIEW_STARTED	SUBMITTED	IN_REVIEW	\N	2026-12-15 08:06:44.24843+00
4dbb2aab-d7ca-475e-aa02-769743369556	eee73faf-e1a6-4221-a69f-ed5ee77961ef	37911fdd-86e9-49ae-91af-0327a50269c2	APPROVED	IN_REVIEW	APPROVED	\N	2026-12-15 08:06:44.274552+00
1450be1c-5769-4695-9e06-19365c86f6ea	4ec1b124-f275-48de-956c-8cdedcea9915	349b9003-34d5-467d-bec6-5d8956f9784f	CREATED	\N	DRAFT	\N	2026-12-15 08:06:45.980403+00
1f1cc613-24de-4413-b371-a8fffa22f36a	4ec1b124-f275-48de-956c-8cdedcea9915	349b9003-34d5-467d-bec6-5d8956f9784f	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:46.01739+00
75917262-8d70-499d-96fc-e904fca34c5b	4ec1b124-f275-48de-956c-8cdedcea9915	321d6433-e607-4667-a5f6-efc2883b4972	REVIEW_STARTED	SUBMITTED	IN_REVIEW	\N	2026-12-15 08:06:46.068215+00
3edb2cb3-5b22-4005-bcd0-01edb531c8e9	4ec1b124-f275-48de-956c-8cdedcea9915	321d6433-e607-4667-a5f6-efc2883b4972	APPROVED	IN_REVIEW	APPROVED	\N	2026-12-15 08:06:46.096736+00
35eeae40-5ab0-4715-8902-59c29149bff7	2cb5ddf4-e1a0-41d2-b772-9211d3c2d945	3593bbad-3412-468c-8bb9-f0883f983215	CREATED	\N	DRAFT	\N	2026-12-15 08:06:48.136436+00
34ba206e-c9a0-4eec-8d43-58bad607e43f	2cb5ddf4-e1a0-41d2-b772-9211d3c2d945	3593bbad-3412-468c-8bb9-f0883f983215	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:48.171862+00
79ea3c93-72ee-4060-a042-ba8110a89189	2cb5ddf4-e1a0-41d2-b772-9211d3c2d945	82e011a4-1303-4875-b474-9b0c4c055b72	REVIEW_STARTED	SUBMITTED	IN_REVIEW	\N	2026-12-15 08:06:48.202372+00
5ca447fc-50e4-42a4-a790-ea8f1b3e5a77	2cb5ddf4-e1a0-41d2-b772-9211d3c2d945	82e011a4-1303-4875-b474-9b0c4c055b72	APPROVED	IN_REVIEW	APPROVED	\N	2026-12-15 08:06:48.232099+00
ee010a88-5342-497e-833b-c8550ea98ea4	242df148-fdb3-43e9-8ec2-ec1dfc066c3c	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	CREATED	\N	DRAFT	\N	2026-12-15 08:06:49.85143+00
dd9448f0-98d8-4e5d-a8ec-037204f7e961	242df148-fdb3-43e9-8ec2-ec1dfc066c3c	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:49.877142+00
49889d43-173d-475a-8f9e-ca642c3e1ae8	d3c48e4e-3571-47d8-b54e-216e16c49541	e763994d-5756-4fdb-995a-802296ed99f2	CREATED	\N	DRAFT	\N	2026-12-15 08:06:50.729758+00
7dce0ec0-41b9-4a66-bdb6-0cf08a818eee	d3c48e4e-3571-47d8-b54e-216e16c49541	e763994d-5756-4fdb-995a-802296ed99f2	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:50.752336+00
105e4b88-c8f8-45ed-9d27-c8f3b3322dcc	6a124c40-3cc4-4135-bb7f-a505ff0fcb4a	c0c0fddf-534e-4a25-9237-1bf97b2091d8	CREATED	\N	DRAFT	\N	2026-12-15 08:06:51.644231+00
9c198c41-4c37-4f40-b5ec-a8c4cb574919	6a124c40-3cc4-4135-bb7f-a505ff0fcb4a	c0c0fddf-534e-4a25-9237-1bf97b2091d8	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:51.670366+00
7fc5c745-080d-4fe0-94df-d8b8f05e8951	56e51633-8229-4040-b575-593aa30799bc	d342c559-016f-4526-a143-37edf648deb1	CREATED	\N	DRAFT	\N	2026-12-15 08:06:52.462289+00
926c4f5b-04fa-4bf3-be47-83b3e10875f5	56e51633-8229-4040-b575-593aa30799bc	d342c559-016f-4526-a143-37edf648deb1	SUBMITTED	DRAFT	SUBMITTED	\N	2026-12-15 08:06:52.50716+00
\.


--
-- Data for Name: system_admin_records; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.system_admin_records (id, kind, payload, created_at) FROM stdin;
\.


--
-- Data for Name: system_governance_accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.system_governance_accounts (user_id, email, full_name, role, status, last_reason, updated_by, updated_at) FROM stdin;
\.


--
-- Data for Name: system_governance_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.system_governance_logs (id, actor_user_id, actor_role, action, target_id, summary, created_at) FROM stdin;
\.


--
-- Data for Name: system_runtime_configs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.system_runtime_configs (key, value, updated_at) FROM stdin;
\.


--
-- Data for Name: talent_evaluations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.talent_evaluations (id, project_id, team_id, subject_user_id, mentor_user_id, period_start, period_end, criteria, overall_feedback, status, created_at, finalized_at, candidate_acknowledged_at, candidate_feedback, candidate_feedback_at, events) FROM stdin;
8eccd788-b911-4097-a092-31a1a66cd320	f1dce056-f4c3-44b0-ac82-91784fa89908	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000006	00000000-0000-4000-8000-000000000004	2026-11-01	2026-11-30	[{"feedback": "Tốt, tuân thủ kiến trúc và viết kiểm thử đầy đủ.", "criterion": "Kỹ năng kỹ thuật & chất lượng mã nguồn"}, {"feedback": "Chủ động trao đổi và hoàn thành đúng cam kết.", "criterion": "Phối hợp nhóm & đúng tiến độ"}]	Hoàn thành xuất sắc nhiệm vụ trong dự án Nền tảng Điều phối Container & Cổng Cảng Thông minh (SmartPort UTH).	EVALUATION_FINAL	2026-12-15 08:06:42.441149+00	2026-12-15 08:06:42.457+00	2026-12-15 08:06:42.479+00	Em cảm ơn thầy/cô đã hướng dẫn chi tiết suốt quá trình thực hiện dự án ạ!	2026-12-15 08:06:42.498+00	[{"id": "9d947309-cb5f-47e8-a421-bd48c40adaef", "action": "FINALIZED", "createdAt": "2026-12-15T08:06:42.457Z", "actorUserId": "00000000-0000-4000-8000-000000000004"}, {"id": "5f3becf3-8b39-4a09-99ff-d12d04a1b039", "action": "CANDIDATE_ACKNOWLEDGED", "createdAt": "2026-12-15T08:06:42.479Z", "actorUserId": "00000000-0000-4000-8000-000000000006"}, {"id": "efa3a3e8-3749-4cf1-9738-e8e64c1287a6", "action": "CANDIDATE_FEEDBACK_SUBMITTED", "createdAt": "2026-12-15T08:06:42.498Z", "actorUserId": "00000000-0000-4000-8000-000000000006"}]
829489d3-14da-4575-b009-e2ba8b2990c8	30fd31fa-8b0a-4461-92b2-4b2612ee4452	97f2c1f4-0f75-42cc-8171-10e528330ffc	77fb863f-2546-475a-8c39-e836b7f33eb9	37911fdd-86e9-49ae-91af-0327a50269c2	2026-11-01	2026-11-30	[{"feedback": "Tốt, tuân thủ kiến trúc và viết kiểm thử đầy đủ.", "criterion": "Kỹ năng kỹ thuật & chất lượng mã nguồn"}, {"feedback": "Chủ động trao đổi và hoàn thành đúng cam kết.", "criterion": "Phối hợp nhóm & đúng tiến độ"}]	Hoàn thành xuất sắc nhiệm vụ trong dự án Hệ thống Đặt lịch Khám Bệnh & Hồ sơ Y tế Điện tử SaigonCare.	EVALUATION_FINAL	2026-12-15 08:06:44.29975+00	2026-12-15 08:06:44.316+00	2026-12-15 08:06:44.331+00	Em cảm ơn thầy/cô đã hướng dẫn chi tiết suốt quá trình thực hiện dự án ạ!	2026-12-15 08:06:44.352+00	[{"id": "87cda4a0-5883-4f6c-b0bc-f3daa8942bd3", "action": "FINALIZED", "createdAt": "2026-12-15T08:06:44.316Z", "actorUserId": "37911fdd-86e9-49ae-91af-0327a50269c2"}, {"id": "988e2aa9-be2b-441e-ba43-6bd53f4d0b31", "action": "CANDIDATE_ACKNOWLEDGED", "createdAt": "2026-12-15T08:06:44.331Z", "actorUserId": "77fb863f-2546-475a-8c39-e836b7f33eb9"}, {"id": "b4137e45-0233-4fcb-b854-801ecb1df8bc", "action": "CANDIDATE_FEEDBACK_SUBMITTED", "createdAt": "2026-12-15T08:06:44.352Z", "actorUserId": "77fb863f-2546-475a-8c39-e836b7f33eb9"}]
89062675-c8c9-4113-bed9-b694b2ad6304	db9805af-530d-4b40-9526-ac6babf1445e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	795646db-0dd3-4dc3-a14f-c188d998884d	321d6433-e607-4667-a5f6-efc2883b4972	2026-11-01	2026-11-30	[{"feedback": "Tốt, tuân thủ kiến trúc và viết kiểm thử đầy đủ.", "criterion": "Kỹ năng kỹ thuật & chất lượng mã nguồn"}, {"feedback": "Chủ động trao đổi và hoàn thành đúng cam kết.", "criterion": "Phối hợp nhóm & đúng tiến độ"}]	Hoàn thành xuất sắc nhiệm vụ trong dự án Hệ thống Quản lý Kho Ngoại quan & Truy xuất Mã vạch (SmartWMS).	EVALUATION_FINAL	2026-12-15 08:06:46.114962+00	2026-12-15 08:06:46.129+00	2026-12-15 08:06:46.147+00	Em cảm ơn thầy/cô đã hướng dẫn chi tiết suốt quá trình thực hiện dự án ạ!	2026-12-15 08:06:46.163+00	[{"id": "549b910c-1457-484c-ac34-3bd4824a0fb9", "action": "FINALIZED", "createdAt": "2026-12-15T08:06:46.129Z", "actorUserId": "321d6433-e607-4667-a5f6-efc2883b4972"}, {"id": "2c0103b1-6033-4afb-aa4d-dd618941f7b9", "action": "CANDIDATE_ACKNOWLEDGED", "createdAt": "2026-12-15T08:06:46.147Z", "actorUserId": "795646db-0dd3-4dc3-a14f-c188d998884d"}, {"id": "e590ccc3-a5c6-4087-a577-49163e9ef2ce", "action": "CANDIDATE_FEEDBACK_SUBMITTED", "createdAt": "2026-12-15T08:06:46.163Z", "actorUserId": "795646db-0dd3-4dc3-a14f-c188d998884d"}]
2ca17242-5650-4bb2-85bf-019db6ff850a	4dee81bf-a8de-4094-81d6-74c0c8100443	4f101ce9-4356-4eda-940e-8b79017a25a0	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	82e011a4-1303-4875-b474-9b0c4c055b72	2026-11-01	2026-11-30	[{"feedback": "Tốt, tuân thủ kiến trúc và viết kiểm thử đầy đủ.", "criterion": "Kỹ năng kỹ thuật & chất lượng mã nguồn"}, {"feedback": "Chủ động trao đổi và hoàn thành đúng cam kết.", "criterion": "Phối hợp nhóm & đúng tiến độ"}]	Hoàn thành xuất sắc nhiệm vụ trong dự án Nền tảng Thi Trực tuyến & Cấp Chứng chỉ Số VietLearn LMS.	EVALUATION_FINAL	2026-12-15 08:06:48.251542+00	2026-12-15 08:06:48.265+00	2026-12-15 08:06:48.286+00	Em cảm ơn thầy/cô đã hướng dẫn chi tiết suốt quá trình thực hiện dự án ạ!	2026-12-15 08:06:48.305+00	[{"id": "a6a9b154-4576-4e28-b833-35b1d929d79d", "action": "FINALIZED", "createdAt": "2026-12-15T08:06:48.265Z", "actorUserId": "82e011a4-1303-4875-b474-9b0c4c055b72"}, {"id": "578fb9a3-4d72-4b94-b112-a9764476a9f1", "action": "CANDIDATE_ACKNOWLEDGED", "createdAt": "2026-12-15T08:06:48.286Z", "actorUserId": "5028831a-3ed5-4e5c-98e8-dbbd99bfdf34"}, {"id": "ab95654e-2f21-4015-9382-cd09a9900b82", "action": "CANDIDATE_FEEDBACK_SUBMITTED", "createdAt": "2026-12-15T08:06:48.305Z", "actorUserId": "5028831a-3ed5-4e5c-98e8-dbbd99bfdf34"}]
\.


--
-- Data for Name: talent_profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.talent_profiles (user_id, email, avatar_file_id, student_id, full_name, faculty, major, cohort, bio, skills, certifications, portfolio_items, created_at, updated_at) FROM stdin;
00000000-0000-4000-8000-000000000005	leader@student.uth.edu.vn	\N	2251120101	Trần Văn Tuấn	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2022	Trưởng nhóm Fullstack giàu kinh nghiệm về NestJS, PostgreSQL, Docker và triển khai hệ thống phân tán.	["NestJS", "TypeScript", "PostgreSQL", "React", "Docker"]	["AWS Certified Cloud Practitioner", "Giải Nhì Olympic Tin học UTH 2025"]	[]	2026-12-15 08:06:36.958692+00	2026-12-15 08:06:36.958692+00
00000000-0000-4000-8000-000000000006	talent@student.uth.edu.vn	\N	2251120102	Lê Thị Minh Anh	Viện Công nghệ Thông tin & Điện, Điện tử	Khoa học Máy tính	K2022	Chuyên phát triển giao diện React/TypeScript, thiết kế trải nghiệm người dùng và kiểm thử tự động E2E.	["React", "TypeScript", "TailwindCSS", "Playwright", "Figma"]	["Google UX Design Certificate"]	[]	2026-12-15 08:06:36.98253+00	2026-12-15 08:06:36.98253+00
54fc58bc-af4e-4788-b084-b9c59bf23d90	sv.nguyenhuy@student.uth.edu.vn	\N	2251120103	Nguyễn Quốc Huy	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2022	Sinh viên K2022 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["NestJS", "PostgreSQL", "Redis", "PayOS"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:37.123189+00	2026-12-15 08:06:37.123189+00
e2f2b52e-d4ae-461f-ba43-4dfd9212603e	sv.phamlinh@student.uth.edu.vn	\N	2251120104	Phạm Ngọc Linh	Viện Công nghệ Thông tin & Điện, Điện tử	Hệ thống Thông tin	K2023	Sinh viên K2023 chuyên ngành Hệ thống Thông tin tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Python", "SQL", "React", "Postman"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:37.268371+00	2026-12-15 08:06:37.268371+00
fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	sv.vohoang@student.uth.edu.vn	\N	2251120105	Võ Hoàng Nam	Viện Công nghệ Thông tin & Điện, Điện tử	Mạng máy tính & ATTT	K2022	Sinh viên K2022 chuyên ngành Mạng máy tính & ATTT tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Flutter", "NestJS", "MQTT", "Docker"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:37.40988+00	2026-12-15 08:06:37.40988+00
21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	sv.doanthao@student.uth.edu.vn	\N	2251120106	Đoàn Phương Thảo	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2023	Sinh viên K2023 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Flutter", "React", "TypeScript", "PostgreSQL"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:37.562756+00	2026-12-15 08:06:37.562756+00
9648bad2-83fa-4ed7-a29c-adc31aa24b82	sv.danglong@student.uth.edu.vn	\N	2251120107	Đặng Thành Long	Viện Công nghệ Thông tin & Điện, Điện tử	Khoa học Máy tính	K2021	Sinh viên K2021 chuyên ngành Khoa học Máy tính tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["NestJS", "React", "Kubernetes", "PostgreSQL"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:37.719967+00	2026-12-15 08:06:37.719967+00
77fb863f-2546-475a-8c39-e836b7f33eb9	sv.trankhang@student.uth.edu.vn	\N	2251120108	Trần Gia Khang	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2022	Sinh viên K2022 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["React", "Next.js", "TypeScript", "TailwindCSS"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:37.858284+00	2026-12-15 08:06:37.858284+00
b0ded0ca-daf9-47f2-9de0-a55f5fadc722	sv.huynhtruc@student.uth.edu.vn	\N	2251120109	Huỳnh Thanh Trúc	Viện Công nghệ Thông tin & Điện, Điện tử	Hệ thống Thông tin	K2022	Sinh viên K2022 chuyên ngành Hệ thống Thông tin tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["PostgreSQL", "Node.js", "Figma", "QA Testing"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:38.002792+00	2026-12-15 08:06:38.002792+00
349b9003-34d5-467d-bec6-5d8956f9784f	sv.lyminh@student.uth.edu.vn	\N	2251120110	Lý Quang Minh	Viện Công nghệ Thông tin & Điện, Điện tử	Trí tuệ Nhân tạo	K2022	Sinh viên K2022 chuyên ngành Trí tuệ Nhân tạo tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Python", "PyTorch", "FastAPI", "Docker"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:38.183895+00	2026-12-15 08:06:38.183895+00
795646db-0dd3-4dc3-a14f-c188d998884d	sv.ngotram@student.uth.edu.vn	\N	2251120111	Ngô Bảo Trâm	Viện Công nghệ Thông tin & Điện, Điện tử	Khoa học Dữ liệu	K2023	Sinh viên K2023 chuyên ngành Khoa học Dữ liệu tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Python", "SQL", "PowerBI", "React"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:38.371266+00	2026-12-15 08:06:38.371266+00
0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	sv.truongphat@student.uth.edu.vn	\N	2251120112	Trương Tấn Phát	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2022	Sinh viên K2022 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["NestJS", "TypeScript", "Docker", "PostgreSQL"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:38.584846+00	2026-12-15 08:06:38.584846+00
3593bbad-3412-468c-8bb9-f0883f983215	sv.buitien@student.uth.edu.vn	\N	2251120113	Bùi Mạnh Tiến	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2021	Sinh viên K2021 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Node.js", "React", "PostgreSQL", "AWS"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:38.775481+00	2026-12-15 08:06:38.775481+00
5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	sv.caonhi@student.uth.edu.vn	\N	2251120114	Cao Yến Nhi	Viện Công nghệ Thông tin & Điện, Điện tử	Hệ thống Thông tin	K2023	Sinh viên K2023 chuyên ngành Hệ thống Thông tin tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["React", "TypeScript", "Figma", "Playwright"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:38.970174+00	2026-12-15 08:06:38.970174+00
2670a34f-b4a9-453f-b724-744ace4617c7	sv.duongdat@student.uth.edu.vn	\N	2251120115	Dương Tiến Đạt	Viện Công nghệ Thông tin & Điện, Điện tử	Mạng máy tính & ATTT	K2022	Sinh viên K2022 chuyên ngành Mạng máy tính & ATTT tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Docker", "Linux", "Nginx", "NestJS"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:39.119062+00	2026-12-15 08:06:39.119062+00
e763994d-5756-4fdb-995a-802296ed99f2	sv.vuhai@student.uth.edu.vn	\N	2251120116	Vũ Ngọc Hải	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2023	Sinh viên K2023 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Flutter", "Dart", "Firebase", "REST API"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:39.305768+00	2026-12-15 08:06:39.305768+00
4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	sv.phanvy@student.uth.edu.vn	\N	2251120117	Phan Khánh Vy	Viện Công nghệ Thông tin & Điện, Điện tử	Khoa học Máy tính	K2022	Sinh viên K2022 chuyên ngành Khoa học Máy tính tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["React", "Redux", "TypeScript", "Jest"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:39.564099+00	2026-12-15 08:06:39.564099+00
42be3486-9e99-4794-9f1d-61d8ee66804b	sv.maihoang@student.uth.edu.vn	\N	2251120118	Mai Huy Hoàng	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2022	Sinh viên K2022 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["NestJS", "GraphQL", "PostgreSQL", "Redis"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:39.838747+00	2026-12-15 08:06:39.838747+00
c0c0fddf-534e-4a25-9237-1bf97b2091d8	sv.tothanh@student.uth.edu.vn	\N	2251120119	Tô Vĩnh Thành	Viện Công nghệ Thông tin & Điện, Điện tử	Trí tuệ Nhân tạo	K2023	Sinh viên K2023 chuyên ngành Trí tuệ Nhân tạo tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Python", "OpenCV", "FastAPI", "Docker"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:40.001016+00	2026-12-15 08:06:40.001016+00
2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	sv.dinhanh@student.uth.edu.vn	\N	2251120120	Đinh Lan Anh	Viện Công nghệ Thông tin & Điện, Điện tử	Hệ thống Thông tin	K2024	Sinh viên K2024 chuyên ngành Hệ thống Thông tin tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["SQL", "TypeScript", "React", "Postman"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:40.137287+00	2026-12-15 08:06:40.137287+00
a1c951f1-5f69-4c92-914f-544716bb7db0	sv.luuduc@student.uth.edu.vn	\N	2251120121	Lưu Minh Đức	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2022	Sinh viên K2022 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Node.js", "Express", "PostgreSQL", "Docker"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:40.302365+00	2026-12-15 08:06:40.302365+00
d342c559-016f-4526-a143-37edf648deb1	sv.chautam@student.uth.edu.vn	\N	2251120122	Châu Mỹ Tâm	Viện Công nghệ Thông tin & Điện, Điện tử	Khoa học Máy tính	K2023	Sinh viên K2023 chuyên ngành Khoa học Máy tính tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["React", "TailwindCSS", "Figma", "Git"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:40.506738+00	2026-12-15 08:06:40.506738+00
125b6aff-c5db-4226-9f54-750dfd3811b2	sv.hophuc@student.uth.edu.vn	\N	2251120123	Hồ Thiên Phúc	Viện Công nghệ Thông tin & Điện, Điện tử	Mạng máy tính & ATTT	K2022	Sinh viên K2022 chuyên ngành Mạng máy tính & ATTT tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["MQTT", "IoT", "NestJS", "Linux"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:40.641664+00	2026-12-15 08:06:40.641664+00
86d6409e-47f9-465b-9b51-c21c3c4be328	sv.lamkiet@student.uth.edu.vn	\N	2251120124	Lâm Tuấn Kiệt	Viện Công nghệ Thông tin & Điện, Điện tử	Kỹ thuật Phần mềm	K2023	Sinh viên K2023 chuyên ngành Kỹ thuật Phần mềm tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Flutter", "Node.js", "PostgreSQL", "Docker"]	["PostgreSQL & Docker Lab Certificate"]	[]	2026-12-15 08:06:40.894878+00	2026-12-15 08:06:40.894878+00
1f30549f-954c-4aa4-b363-8c80d7b07797	sv.taquynh@student.uth.edu.vn	\N	2251120125	Tạ Như Quỳnh	Viện Công nghệ Thông tin & Điện, Điện tử	Hệ thống Thông tin	K2024	Sinh viên K2024 chuyên ngành Hệ thống Thông tin tại UTH, sẵn sàng tham gia dự án thực chiến doanh nghiệp.	["Python", "SQL", "React", "Excel"]	["Chứng chỉ Tin học UTH", "Agile Scrum Fundamentals"]	[]	2026-12-15 08:06:41.038952+00	2026-12-15 08:06:41.038952+00
\.


--
-- Data for Name: task_state_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.task_state_events (id, target_type, target_id, actor_user_id, from_status, to_status, action, note, created_at) FROM stdin;
5cf9250d-d71c-4210-8688-7b4f3f045b35	TASK	7a9c3842-ee36-4e89-afd6-4189d85e3c0c	00000000-0000-4000-8000-000000000004	\N	PLANNED	CREATED	\N	2026-12-15 08:06:41.828183+00
26a2f89a-5001-4e67-babf-c690d61b9239	TASK	7a9c3842-ee36-4e89-afd6-4189d85e3c0c	00000000-0000-4000-8000-000000000004	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:41.882383+00
8039a7b2-8aca-45e6-861d-41eab189fc54	TASK	7a9c3842-ee36-4e89-afd6-4189d85e3c0c	00000000-0000-4000-8000-000000000005	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:41.919206+00
833d8335-0ec4-43d3-9e97-21b32d621b8a	TASK	7a9c3842-ee36-4e89-afd6-4189d85e3c0c	00000000-0000-4000-8000-000000000005	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:41.948948+00
aa69e7c9-f89d-4e2d-8443-d7e348044903	TASK	7a9c3842-ee36-4e89-afd6-4189d85e3c0c	00000000-0000-4000-8000-000000000004	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:41.980962+00
8876c974-bba5-4917-a8cd-530dbf6f9d98	TASK	90a7ed29-3be0-46ec-9e92-9ed22e124850	00000000-0000-4000-8000-000000000004	\N	PLANNED	CREATED	\N	2026-12-15 08:06:42.015108+00
438459eb-c3b9-4d41-823f-c13cb0633456	TASK	90a7ed29-3be0-46ec-9e92-9ed22e124850	00000000-0000-4000-8000-000000000004	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:42.054183+00
2c30146f-5618-411a-8642-d4acb8e32a83	TASK	90a7ed29-3be0-46ec-9e92-9ed22e124850	00000000-0000-4000-8000-000000000006	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:42.090926+00
5bcea28d-8685-4b8b-8dba-f28ce35cf30c	TASK	90a7ed29-3be0-46ec-9e92-9ed22e124850	00000000-0000-4000-8000-000000000006	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:42.112617+00
ce25f8ed-eb87-4c78-a0f6-9b04447b1378	TASK	90a7ed29-3be0-46ec-9e92-9ed22e124850	00000000-0000-4000-8000-000000000004	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:42.140001+00
b39b756d-a79a-4e7c-9712-8bb28fa0edcb	TASK	8cd2bda4-24d9-4ef4-95dd-11a645b977e5	00000000-0000-4000-8000-000000000004	\N	PLANNED	CREATED	\N	2026-12-15 08:06:42.16348+00
200128df-2540-4537-9ac4-5c1e8a190b24	TASK	8cd2bda4-24d9-4ef4-95dd-11a645b977e5	00000000-0000-4000-8000-000000000004	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:42.195496+00
94de55d5-e032-4e0f-8483-1832278a327e	TASK	8cd2bda4-24d9-4ef4-95dd-11a645b977e5	54fc58bc-af4e-4788-b084-b9c59bf23d90	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:42.233628+00
70faddaf-91b4-4aad-96ef-4b1fcd5caadb	TASK	8cd2bda4-24d9-4ef4-95dd-11a645b977e5	54fc58bc-af4e-4788-b084-b9c59bf23d90	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:42.263843+00
915bd330-e351-4aea-ad80-335d996896bc	TASK	8cd2bda4-24d9-4ef4-95dd-11a645b977e5	00000000-0000-4000-8000-000000000004	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:42.306721+00
bbcb162e-92a8-4837-b8ab-339d4b661c82	TASK	c7801aa7-e4d0-47a4-a5b7-931a2eaa5eed	37911fdd-86e9-49ae-91af-0327a50269c2	\N	PLANNED	CREATED	\N	2026-12-15 08:06:43.706685+00
c247be21-b539-48c4-b49f-c9c67b4a7a02	TASK	c7801aa7-e4d0-47a4-a5b7-931a2eaa5eed	37911fdd-86e9-49ae-91af-0327a50269c2	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:43.738739+00
79ab1a8f-865d-47c8-9096-ff3090799ef7	TASK	c7801aa7-e4d0-47a4-a5b7-931a2eaa5eed	9648bad2-83fa-4ed7-a29c-adc31aa24b82	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:43.774614+00
b06593af-2f7e-40d4-8096-8bd74e9deb80	TASK	c7801aa7-e4d0-47a4-a5b7-931a2eaa5eed	9648bad2-83fa-4ed7-a29c-adc31aa24b82	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:43.806174+00
c02c3f69-b63b-4cb2-a644-f1a633d8e8fb	TASK	c7801aa7-e4d0-47a4-a5b7-931a2eaa5eed	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:43.841208+00
d6b8c330-63e2-481d-9775-6bb04c59ad47	TASK	e1d73d3c-aec7-4453-bf5e-51e01909906b	37911fdd-86e9-49ae-91af-0327a50269c2	\N	PLANNED	CREATED	\N	2026-12-15 08:06:43.867652+00
9618bed9-1369-46bc-a4c4-b7aa447f157b	TASK	e1d73d3c-aec7-4453-bf5e-51e01909906b	37911fdd-86e9-49ae-91af-0327a50269c2	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:43.913085+00
7f6201ba-0ae9-4a48-aa14-8ec5ff391852	TASK	e1d73d3c-aec7-4453-bf5e-51e01909906b	77fb863f-2546-475a-8c39-e836b7f33eb9	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:43.939862+00
7ad6b393-a68b-4a4a-9341-35120af38a2e	TASK	e1d73d3c-aec7-4453-bf5e-51e01909906b	77fb863f-2546-475a-8c39-e836b7f33eb9	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:43.974001+00
6f01237e-934e-4f93-8ba6-2cfd45d7a07f	TASK	e1d73d3c-aec7-4453-bf5e-51e01909906b	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:44.002498+00
92a5e0be-52e0-4a33-a00b-d15a6190dbb8	TASK	52722e47-865d-4ff3-a2db-063c8c14c3f1	37911fdd-86e9-49ae-91af-0327a50269c2	\N	PLANNED	CREATED	\N	2026-12-15 08:06:44.033048+00
5084b619-89d0-4183-80d3-7ffe4ea4297b	TASK	52722e47-865d-4ff3-a2db-063c8c14c3f1	37911fdd-86e9-49ae-91af-0327a50269c2	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:44.07606+00
9578af5f-c780-4931-b4cb-d45aa0e338af	TASK	52722e47-865d-4ff3-a2db-063c8c14c3f1	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:44.102434+00
8a7429e4-a20c-4206-8872-de89e628a7c1	TASK	52722e47-865d-4ff3-a2db-063c8c14c3f1	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:44.134074+00
8a5d76cf-7abf-4261-9452-f93f6d783983	TASK	52722e47-865d-4ff3-a2db-063c8c14c3f1	37911fdd-86e9-49ae-91af-0327a50269c2	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:44.170455+00
86266d89-a115-4b81-ab02-283965d2569e	TASK	829b9435-a5eb-4200-adf9-0b2f1ffef77b	321d6433-e607-4667-a5f6-efc2883b4972	\N	PLANNED	CREATED	\N	2026-12-15 08:06:45.396831+00
1b47388e-e2ca-4d4f-ad99-0871d0a49d88	TASK	829b9435-a5eb-4200-adf9-0b2f1ffef77b	321d6433-e607-4667-a5f6-efc2883b4972	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:45.441421+00
efe0c996-8605-41fe-89fe-ed6ced720ba6	TASK	829b9435-a5eb-4200-adf9-0b2f1ffef77b	349b9003-34d5-467d-bec6-5d8956f9784f	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:45.469813+00
0de699db-7370-43c0-8709-5fac767e6426	TASK	829b9435-a5eb-4200-adf9-0b2f1ffef77b	349b9003-34d5-467d-bec6-5d8956f9784f	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:45.513572+00
935890aa-2e3a-4f34-9116-0af008b4e32b	TASK	829b9435-a5eb-4200-adf9-0b2f1ffef77b	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:45.562764+00
2ec134a3-20f5-4c59-b68a-b38771ef8707	TASK	185ccf59-2801-47c5-9fda-d225e7b641df	321d6433-e607-4667-a5f6-efc2883b4972	\N	PLANNED	CREATED	\N	2026-12-15 08:06:45.595883+00
9099a545-8005-4428-adf4-49e85aad87c5	TASK	185ccf59-2801-47c5-9fda-d225e7b641df	321d6433-e607-4667-a5f6-efc2883b4972	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:45.639285+00
458f4660-f3ce-4397-930a-4513f0aee277	TASK	185ccf59-2801-47c5-9fda-d225e7b641df	795646db-0dd3-4dc3-a14f-c188d998884d	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:45.672786+00
5012d779-a0e3-4cd2-9e34-95a1ab4cded9	TASK	185ccf59-2801-47c5-9fda-d225e7b641df	795646db-0dd3-4dc3-a14f-c188d998884d	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:45.716145+00
ca666efc-1353-4649-b4a4-fe7756460be2	TASK	185ccf59-2801-47c5-9fda-d225e7b641df	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:45.747803+00
d9940558-6d0f-4065-94ef-58703b3f92ee	TASK	ebf15b39-b5e8-4995-9292-ce8d73308fe0	321d6433-e607-4667-a5f6-efc2883b4972	\N	PLANNED	CREATED	\N	2026-12-15 08:06:45.780035+00
b1a7e633-8d1b-471b-b010-6d5035900e9e	TASK	ebf15b39-b5e8-4995-9292-ce8d73308fe0	321d6433-e607-4667-a5f6-efc2883b4972	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:45.82424+00
de6e412c-55be-4403-94ac-b6ee2fd013e1	TASK	ebf15b39-b5e8-4995-9292-ce8d73308fe0	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:45.864178+00
dd74311a-8bb6-41f7-a41a-4cbc0c5d88bb	TASK	ebf15b39-b5e8-4995-9292-ce8d73308fe0	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:45.896501+00
d66523fb-15d1-4db7-b051-5ef707650f6a	TASK	ebf15b39-b5e8-4995-9292-ce8d73308fe0	321d6433-e607-4667-a5f6-efc2883b4972	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:45.934588+00
dee34886-c231-45e7-ad33-cdbee85ccec8	TASK	eb71dee9-f838-49c4-bac7-da86e19ba4ca	82e011a4-1303-4875-b474-9b0c4c055b72	\N	PLANNED	CREATED	\N	2026-12-15 08:06:47.566014+00
4e4e24af-ec95-4ff8-b74b-01c24d0729e5	TASK	eb71dee9-f838-49c4-bac7-da86e19ba4ca	82e011a4-1303-4875-b474-9b0c4c055b72	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:47.616504+00
a4ec2604-529b-405b-9905-32acffcdbcad	TASK	eb71dee9-f838-49c4-bac7-da86e19ba4ca	3593bbad-3412-468c-8bb9-f0883f983215	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:47.648966+00
4d08972d-36fd-454e-b1de-1161c04c39ae	TASK	eb71dee9-f838-49c4-bac7-da86e19ba4ca	3593bbad-3412-468c-8bb9-f0883f983215	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:47.685304+00
1d903fd2-7b7c-4520-87bd-b314d0466cca	TASK	eb71dee9-f838-49c4-bac7-da86e19ba4ca	82e011a4-1303-4875-b474-9b0c4c055b72	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:47.730237+00
4fdb4ab1-5522-46df-a240-3ffcdc5c1c71	TASK	761e5d4e-cfee-4202-a78a-a38a998c6ca4	82e011a4-1303-4875-b474-9b0c4c055b72	\N	PLANNED	CREATED	\N	2026-12-15 08:06:47.778637+00
615ca747-15d7-435e-a44f-abe557c3dfaa	TASK	761e5d4e-cfee-4202-a78a-a38a998c6ca4	82e011a4-1303-4875-b474-9b0c4c055b72	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:47.838042+00
b47447c6-2a35-4c99-b2c1-d1863700778a	TASK	761e5d4e-cfee-4202-a78a-a38a998c6ca4	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:47.866363+00
b4845733-f5fd-4d5a-97a4-6efcb7b6f0dc	TASK	761e5d4e-cfee-4202-a78a-a38a998c6ca4	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:47.896612+00
f2f5e8c1-fb26-40be-ab51-dd0cdaca4432	TASK	761e5d4e-cfee-4202-a78a-a38a998c6ca4	82e011a4-1303-4875-b474-9b0c4c055b72	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:47.920675+00
699cb810-f1cf-4e16-b8eb-5c9426d14677	TASK	65f10d0d-875a-469f-81d9-226808c8d18e	82e011a4-1303-4875-b474-9b0c4c055b72	\N	PLANNED	CREATED	\N	2026-12-15 08:06:47.943112+00
034f1d7b-2116-49e6-9f4a-2b53901fd5d9	TASK	65f10d0d-875a-469f-81d9-226808c8d18e	82e011a4-1303-4875-b474-9b0c4c055b72	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:47.978766+00
d89a7dd2-a187-4b9e-b264-a52568804516	TASK	65f10d0d-875a-469f-81d9-226808c8d18e	2670a34f-b4a9-453f-b724-744ace4617c7	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:48.017017+00
85ef8a68-c6f6-4c6f-a23b-59db821a8cec	TASK	65f10d0d-875a-469f-81d9-226808c8d18e	2670a34f-b4a9-453f-b724-744ace4617c7	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:48.062088+00
afe4af3e-862a-4e3d-80fb-929a6c7ac4e9	TASK	65f10d0d-875a-469f-81d9-226808c8d18e	82e011a4-1303-4875-b474-9b0c4c055b72	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Đạt chuẩn chất lượng production, chấp thuận bàn giao.	2026-12-15 08:06:48.10439+00
5bd8caf1-e4db-4456-ad71-2391fdcd8d95	TASK	8edf106f-bd7c-424b-a2e7-0c82f17fbd1d	2133001b-ccc0-4d98-be57-ee48528f00fc	\N	PLANNED	CREATED	\N	2026-12-15 08:06:50.425585+00
3f10de2f-2d86-40ee-9f46-24097436fc8f	TASK	8edf106f-bd7c-424b-a2e7-0c82f17fbd1d	2133001b-ccc0-4d98-be57-ee48528f00fc	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:50.447141+00
44951259-7e65-44cb-876b-c4cb42ab0557	TASK	8edf106f-bd7c-424b-a2e7-0c82f17fbd1d	e763994d-5756-4fdb-995a-802296ed99f2	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:50.468123+00
d25597f4-3f78-4038-a8bb-d7c7405e9f56	TASK	8edf106f-bd7c-424b-a2e7-0c82f17fbd1d	e763994d-5756-4fdb-995a-802296ed99f2	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:50.4914+00
eb5fee3e-92e6-433f-9910-9c1dc0a330b9	TASK	8edf106f-bd7c-424b-a2e7-0c82f17fbd1d	2133001b-ccc0-4d98-be57-ee48528f00fc	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Hoàn thành tốt, chuyển sang sprint tiếp theo.	2026-12-15 08:06:50.512529+00
6a81810d-8f8a-42d8-8bb2-e07c318fbb9e	TASK	a57850c3-a4c2-4b39-b30f-644a04587d33	2133001b-ccc0-4d98-be57-ee48528f00fc	\N	PLANNED	CREATED	\N	2026-12-15 08:06:50.531539+00
1b4593c2-e54b-437d-b735-5f7a4356586d	TASK	a57850c3-a4c2-4b39-b30f-644a04587d33	2133001b-ccc0-4d98-be57-ee48528f00fc	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:50.557993+00
74c727fc-a56e-4e4f-ad6f-bedde5a3fd40	TASK	a57850c3-a4c2-4b39-b30f-644a04587d33	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:50.578647+00
a72209df-b566-4ac0-b457-010d96b6d695	TASK	a57850c3-a4c2-4b39-b30f-644a04587d33	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:50.59689+00
75853af5-80b1-4edf-8934-14fbe74c8a04	TASK	f5ebaf60-ccfd-484e-adba-a53611b17f8e	2133001b-ccc0-4d98-be57-ee48528f00fc	\N	PLANNED	CREATED	\N	2026-12-15 08:06:50.618503+00
55731b30-b923-46a4-86c6-1b024b31e897	TASK	f5ebaf60-ccfd-484e-adba-a53611b17f8e	2133001b-ccc0-4d98-be57-ee48528f00fc	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:50.639772+00
e6a36ce3-f329-4600-88b5-22b117c2f4a7	TASK	f5ebaf60-ccfd-484e-adba-a53611b17f8e	42be3486-9e99-4794-9f1d-61d8ee66804b	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:50.65535+00
a2b60706-f12b-4ab2-8d40-bcf418ccdaaf	TASK	492b479e-e08f-45af-a84a-ed35c7cd722b	4a305d5c-a900-42f4-8550-b2dca3605b83	\N	PLANNED	CREATED	\N	2026-12-15 08:06:52.142319+00
68df6d81-286c-4302-89e1-0ccb758aa84d	TASK	492b479e-e08f-45af-a84a-ed35c7cd722b	4a305d5c-a900-42f4-8550-b2dca3605b83	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:52.168633+00
0f45b838-0e09-42f1-b1f6-d36ae6215016	TASK	492b479e-e08f-45af-a84a-ed35c7cd722b	d342c559-016f-4526-a143-37edf648deb1	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:52.188512+00
adc0ceed-81b0-4d88-8863-43de266d485f	TASK	492b479e-e08f-45af-a84a-ed35c7cd722b	d342c559-016f-4526-a143-37edf648deb1	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:52.212642+00
cf92de8e-4318-42db-9a14-a22148995fed	TASK	492b479e-e08f-45af-a84a-ed35c7cd722b	4a305d5c-a900-42f4-8550-b2dca3605b83	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Hoàn thành tốt, chuyển sang sprint tiếp theo.	2026-12-15 08:06:52.233998+00
aee9ee97-fc18-4acb-a20b-1bb9dfc133b8	TASK	7d9e7f84-cb09-4183-8c5a-ee252c428367	4a305d5c-a900-42f4-8550-b2dca3605b83	\N	PLANNED	CREATED	\N	2026-12-15 08:06:52.250277+00
6b13b957-4419-4671-ab8b-00dbd406d3fb	TASK	7d9e7f84-cb09-4183-8c5a-ee252c428367	4a305d5c-a900-42f4-8550-b2dca3605b83	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:52.274435+00
f3b3f7b4-4ef4-4105-ba1d-5e4dd8167bf1	TASK	7d9e7f84-cb09-4183-8c5a-ee252c428367	125b6aff-c5db-4226-9f54-750dfd3811b2	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:52.290501+00
05231f36-1acf-44ad-a798-380dc13d3335	TASK	7d9e7f84-cb09-4183-8c5a-ee252c428367	125b6aff-c5db-4226-9f54-750dfd3811b2	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:52.307898+00
3f71c85a-317e-4c7f-a13f-88cb13e4d54c	TASK	48eef5fd-46bf-47ee-803b-7d415595f969	4a305d5c-a900-42f4-8550-b2dca3605b83	\N	PLANNED	CREATED	\N	2026-12-15 08:06:52.331563+00
a906fb01-67b5-411f-a52a-76046aef5a5f	TASK	48eef5fd-46bf-47ee-803b-7d415595f969	4a305d5c-a900-42f4-8550-b2dca3605b83	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:52.359668+00
7b2eb22a-c391-4d3b-94e0-1216487aaf00	TASK	48eef5fd-46bf-47ee-803b-7d415595f969	86d6409e-47f9-465b-9b51-c21c3c4be328	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:52.381757+00
b4d35f5c-e056-418b-a69d-6778eab8bdaf	TASK	5d108fcf-e125-4451-8bff-7248f5d40a3e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	\N	PLANNED	CREATED	\N	2026-12-15 08:06:49.518816+00
fa72d46d-bd7b-4012-aa59-663c315198fe	TASK	5d108fcf-e125-4451-8bff-7248f5d40a3e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:49.554092+00
9ab25701-3c55-4040-98b8-a06354885e4e	TASK	5d108fcf-e125-4451-8bff-7248f5d40a3e	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:49.572139+00
a0116479-08f0-41a4-acb2-8c5556133f2e	TASK	5d108fcf-e125-4451-8bff-7248f5d40a3e	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:49.58984+00
4b5f184b-6fa6-4e68-94d5-021ef501c553	TASK	5d108fcf-e125-4451-8bff-7248f5d40a3e	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Hoàn thành tốt, chuyển sang sprint tiếp theo.	2026-12-15 08:06:49.616688+00
a3a9b921-d4b2-4e44-8a11-4c3541241bf1	TASK	e83465bd-02dc-4fc2-9efb-45bbf16863b4	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	\N	PLANNED	CREATED	\N	2026-12-15 08:06:49.634439+00
6babb519-0a67-44f9-95a5-2c5e25320d1d	TASK	e83465bd-02dc-4fc2-9efb-45bbf16863b4	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:49.654864+00
4832b142-a2a4-4367-b953-554b6c106267	TASK	e83465bd-02dc-4fc2-9efb-45bbf16863b4	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:49.677428+00
e8851a2d-689d-40b8-903b-27f30af18336	TASK	e83465bd-02dc-4fc2-9efb-45bbf16863b4	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:49.696537+00
cff9acaa-cd97-4a4d-83ae-43d35d54f9a9	TASK	090c30ce-287b-4aac-bcd2-b2c86f83c8bd	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	\N	PLANNED	CREATED	\N	2026-12-15 08:06:49.715382+00
043f747d-203f-4cc6-bd19-ac1727a7df75	TASK	090c30ce-287b-4aac-bcd2-b2c86f83c8bd	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:49.736185+00
3925c8eb-1011-4043-9431-f7a55278240a	TASK	090c30ce-287b-4aac-bcd2-b2c86f83c8bd	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:49.755922+00
6bd0f28c-003d-451f-9df9-6ab7a845744d	TASK	656bd27e-0993-446c-a42d-dd96a24a35cc	ea300cea-795f-4e38-9c4d-d745777eede6	\N	PLANNED	CREATED	\N	2026-12-15 08:06:51.284401+00
5ca2af84-fd45-41f0-953c-16a37cde9e6c	TASK	656bd27e-0993-446c-a42d-dd96a24a35cc	ea300cea-795f-4e38-9c4d-d745777eede6	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:51.310583+00
6d785199-9160-44a9-bc87-1a57a1fcff61	TASK	656bd27e-0993-446c-a42d-dd96a24a35cc	c0c0fddf-534e-4a25-9237-1bf97b2091d8	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:51.329361+00
d9440383-b0b2-4f8a-b445-0776c13bd2d7	TASK	656bd27e-0993-446c-a42d-dd96a24a35cc	c0c0fddf-534e-4a25-9237-1bf97b2091d8	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:51.351697+00
a2c9c6a4-b777-4844-bff9-5ea5ee09b6ea	TASK	656bd27e-0993-446c-a42d-dd96a24a35cc	ea300cea-795f-4e38-9c4d-d745777eede6	SUBMITTED_FOR_REVIEW	COMPLETED	COMPLETED	Hoàn thành tốt, chuyển sang sprint tiếp theo.	2026-12-15 08:06:51.375453+00
6423bc0f-b9dd-41ee-9971-c94d87e885e9	TASK	41fe5399-860d-466d-84cd-1dbaabda702c	ea300cea-795f-4e38-9c4d-d745777eede6	\N	PLANNED	CREATED	\N	2026-12-15 08:06:51.395826+00
48909b75-6ac2-48d3-9077-3366475b7bd0	TASK	41fe5399-860d-466d-84cd-1dbaabda702c	ea300cea-795f-4e38-9c4d-d745777eede6	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:51.42521+00
a0479638-0a41-4e39-b1c2-ef052073570d	TASK	41fe5399-860d-466d-84cd-1dbaabda702c	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:51.448773+00
834853e3-c634-4559-93d6-87b4dfb9d029	TASK	41fe5399-860d-466d-84cd-1dbaabda702c	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	IN_PROGRESS	SUBMITTED_FOR_REVIEW	SUBMITTED	\N	2026-12-15 08:06:51.468004+00
42f55839-7dc0-4f54-ad41-22bedaf6c2d2	TASK	26f0d310-1cb6-4b44-9c7f-219e451e470d	ea300cea-795f-4e38-9c4d-d745777eede6	\N	PLANNED	CREATED	\N	2026-12-15 08:06:51.488764+00
695f0440-1cbd-4774-b043-71f28255584f	TASK	26f0d310-1cb6-4b44-9c7f-219e451e470d	ea300cea-795f-4e38-9c4d-d745777eede6	PLANNED	ASSIGNED	ASSIGNED	INDIVIDUAL	2026-12-15 08:06:51.516445+00
dfc62f12-d72f-49cb-ac14-04b3d2db90b2	TASK	26f0d310-1cb6-4b44-9c7f-219e451e470d	a1c951f1-5f69-4c92-914f-544716bb7db0	ASSIGNED	IN_PROGRESS	STARTED	\N	2026-12-15 08:06:51.546457+00
\.


--
-- Data for Name: team_allocation_proposals; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.team_allocation_proposals (id, project_id, team_id, proposer_user_id, reviewer_user_id, team_updated_at, period_start, period_end, allocations, member_user_ids, rationale, status, review_note, events, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: team_audit_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.team_audit_events (id, team_id, actor_user_id, action, subject_user_id, previous_user_id, created_at) FROM stdin;
0ed77ca5-e201-4dc0-91dc-d22ca514988b	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000004	TEAM_CREATED	\N	\N	2026-12-15 08:06:41.612394+00
3e415b99-9eda-432a-becc-00b23f4f1017	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000004	MEMBER_ADDED	00000000-0000-4000-8000-000000000005	\N	2026-12-15 08:06:41.62059+00
a7d4829a-560f-4419-84df-f619075a6fe3	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000004	MEMBER_ADDED	00000000-0000-4000-8000-000000000006	\N	2026-12-15 08:06:41.626945+00
4e3a5030-ee90-493e-9f8d-e54596253387	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000004	MEMBER_ADDED	54fc58bc-af4e-4788-b084-b9c59bf23d90	\N	2026-12-15 08:06:41.633427+00
c0446f12-1bf6-4b03-892e-5dd113fd47c2	860ece0a-851f-400f-91dd-df7ff171a153	00000000-0000-4000-8000-000000000004	LEADER_APPOINTED	00000000-0000-4000-8000-000000000005	\N	2026-12-15 08:06:41.698422+00
b6e46957-1bce-4fce-8a92-11b552f43b18	97f2c1f4-0f75-42cc-8171-10e528330ffc	37911fdd-86e9-49ae-91af-0327a50269c2	TEAM_CREATED	\N	\N	2026-12-15 08:06:43.558039+00
07a1be24-6abe-4743-8c6c-1e0e42779a0a	97f2c1f4-0f75-42cc-8171-10e528330ffc	37911fdd-86e9-49ae-91af-0327a50269c2	MEMBER_ADDED	9648bad2-83fa-4ed7-a29c-adc31aa24b82	\N	2026-12-15 08:06:43.567849+00
08c60989-7716-4b9c-b63e-a9b364e13b54	97f2c1f4-0f75-42cc-8171-10e528330ffc	37911fdd-86e9-49ae-91af-0327a50269c2	MEMBER_ADDED	77fb863f-2546-475a-8c39-e836b7f33eb9	\N	2026-12-15 08:06:43.573819+00
5e5710a9-80bb-4627-9f5e-3409169de9ea	97f2c1f4-0f75-42cc-8171-10e528330ffc	37911fdd-86e9-49ae-91af-0327a50269c2	MEMBER_ADDED	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	\N	2026-12-15 08:06:43.580622+00
e95e9810-f3d2-4f03-a755-a1b54637c3aa	97f2c1f4-0f75-42cc-8171-10e528330ffc	37911fdd-86e9-49ae-91af-0327a50269c2	LEADER_APPOINTED	9648bad2-83fa-4ed7-a29c-adc31aa24b82	\N	2026-12-15 08:06:43.628698+00
969c337d-3d08-44db-b3f6-acbd514f1a75	9e07fbaf-1193-45c6-8040-d1ba636b7abd	321d6433-e607-4667-a5f6-efc2883b4972	TEAM_CREATED	\N	\N	2026-12-15 08:06:45.219803+00
d7ce3370-c297-4a83-a25f-1f6f39503243	9e07fbaf-1193-45c6-8040-d1ba636b7abd	321d6433-e607-4667-a5f6-efc2883b4972	MEMBER_ADDED	349b9003-34d5-467d-bec6-5d8956f9784f	\N	2026-12-15 08:06:45.225457+00
c8339c32-9406-4f31-be62-46e16637bc2b	9e07fbaf-1193-45c6-8040-d1ba636b7abd	321d6433-e607-4667-a5f6-efc2883b4972	MEMBER_ADDED	795646db-0dd3-4dc3-a14f-c188d998884d	\N	2026-12-15 08:06:45.231292+00
8668dd3a-aca6-4090-987c-3dce889408e3	9e07fbaf-1193-45c6-8040-d1ba636b7abd	321d6433-e607-4667-a5f6-efc2883b4972	MEMBER_ADDED	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	\N	2026-12-15 08:06:45.23729+00
714ec84a-1e56-43a2-a510-83427671766e	9e07fbaf-1193-45c6-8040-d1ba636b7abd	321d6433-e607-4667-a5f6-efc2883b4972	LEADER_APPOINTED	349b9003-34d5-467d-bec6-5d8956f9784f	\N	2026-12-15 08:06:45.264122+00
a4cddaa3-43d5-4047-82be-f412482eae6a	4f101ce9-4356-4eda-940e-8b79017a25a0	82e011a4-1303-4875-b474-9b0c4c055b72	TEAM_CREATED	\N	\N	2026-12-15 08:06:47.388906+00
65afa0c6-b4b7-4c1d-bd92-289aa7d82615	4f101ce9-4356-4eda-940e-8b79017a25a0	82e011a4-1303-4875-b474-9b0c4c055b72	MEMBER_ADDED	3593bbad-3412-468c-8bb9-f0883f983215	\N	2026-12-15 08:06:47.394002+00
eca48725-c79f-45dd-b287-9cb4973129cc	4f101ce9-4356-4eda-940e-8b79017a25a0	82e011a4-1303-4875-b474-9b0c4c055b72	MEMBER_ADDED	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	\N	2026-12-15 08:06:47.398591+00
17f466e3-dadb-4139-8768-bbd6682978a2	4f101ce9-4356-4eda-940e-8b79017a25a0	82e011a4-1303-4875-b474-9b0c4c055b72	MEMBER_ADDED	2670a34f-b4a9-453f-b724-744ace4617c7	\N	2026-12-15 08:06:47.403003+00
0ff309e3-b38e-417f-8ab9-9eedfb0358f0	4f101ce9-4356-4eda-940e-8b79017a25a0	82e011a4-1303-4875-b474-9b0c4c055b72	LEADER_APPOINTED	3593bbad-3412-468c-8bb9-f0883f983215	\N	2026-12-15 08:06:47.435158+00
0bfbfd89-aeb0-47bd-bb53-72c5ba4f1b8b	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	TEAM_CREATED	\N	\N	2026-12-15 08:06:49.356899+00
e5e4782f-a6a8-461f-ba06-dca5dcdf844a	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	MEMBER_ADDED	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	\N	2026-12-15 08:06:49.365056+00
7e2d434a-e273-452e-a6c1-b03a504dea53	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	MEMBER_ADDED	21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	\N	2026-12-15 08:06:49.373202+00
c45e043d-a25a-46f7-9914-9605b6005102	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	MEMBER_ADDED	e2f2b52e-d4ae-461f-ba43-4dfd9212603e	\N	2026-12-15 08:06:49.381833+00
e911220c-9018-45e9-86d9-6d2f0656c099	fc8a936c-5f22-4072-ab4d-3a9a7bd062cf	3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	LEADER_APPOINTED	fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	\N	2026-12-15 08:06:49.422948+00
0109ef0f-16c4-42c5-85fa-40a79d3e505b	8164c23b-576d-400c-bc5a-95c521469178	2133001b-ccc0-4d98-be57-ee48528f00fc	TEAM_CREATED	\N	\N	2026-12-15 08:06:50.338074+00
d36e0887-61b8-4e0b-974f-415ccbbc45fa	8164c23b-576d-400c-bc5a-95c521469178	2133001b-ccc0-4d98-be57-ee48528f00fc	MEMBER_ADDED	e763994d-5756-4fdb-995a-802296ed99f2	\N	2026-12-15 08:06:50.344366+00
7d4e47e6-6f7e-454d-8c3a-ba8d523887fa	8164c23b-576d-400c-bc5a-95c521469178	2133001b-ccc0-4d98-be57-ee48528f00fc	MEMBER_ADDED	4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	\N	2026-12-15 08:06:50.348792+00
9c8eb011-040b-406c-9e0d-c59af83f5aa5	8164c23b-576d-400c-bc5a-95c521469178	2133001b-ccc0-4d98-be57-ee48528f00fc	MEMBER_ADDED	42be3486-9e99-4794-9f1d-61d8ee66804b	\N	2026-12-15 08:06:50.353175+00
eca5598e-8871-4c80-a2b4-79c7e657703c	8164c23b-576d-400c-bc5a-95c521469178	2133001b-ccc0-4d98-be57-ee48528f00fc	LEADER_APPOINTED	e763994d-5756-4fdb-995a-802296ed99f2	\N	2026-12-15 08:06:50.372637+00
de45a941-fb22-4965-b0e0-4278a70572a6	9b1cf39e-7661-402a-96a5-f4737a372b08	ea300cea-795f-4e38-9c4d-d745777eede6	TEAM_CREATED	\N	\N	2026-12-15 08:06:51.154864+00
9c13625c-0a6f-4a04-a063-3f637648c893	9b1cf39e-7661-402a-96a5-f4737a372b08	ea300cea-795f-4e38-9c4d-d745777eede6	MEMBER_ADDED	c0c0fddf-534e-4a25-9237-1bf97b2091d8	\N	2026-12-15 08:06:51.162275+00
fffa62ea-c5b7-4503-bd47-d7b5f779424d	9b1cf39e-7661-402a-96a5-f4737a372b08	ea300cea-795f-4e38-9c4d-d745777eede6	MEMBER_ADDED	2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	\N	2026-12-15 08:06:51.167661+00
76120a17-d296-45a9-937f-be5ab1de953c	9b1cf39e-7661-402a-96a5-f4737a372b08	ea300cea-795f-4e38-9c4d-d745777eede6	MEMBER_ADDED	a1c951f1-5f69-4c92-914f-544716bb7db0	\N	2026-12-15 08:06:51.172555+00
5384d346-de29-4e94-b4f5-5850b3fe0e2e	9b1cf39e-7661-402a-96a5-f4737a372b08	ea300cea-795f-4e38-9c4d-d745777eede6	LEADER_APPOINTED	c0c0fddf-534e-4a25-9237-1bf97b2091d8	\N	2026-12-15 08:06:51.205974+00
5833247e-d04e-439a-b9d0-95bd00d61935	c1769b3e-80e8-40f9-a501-91c25600f40c	4a305d5c-a900-42f4-8550-b2dca3605b83	TEAM_CREATED	\N	\N	2026-12-15 08:06:52.055074+00
72392a86-3e12-45eb-8bf9-87d4bc2a07d9	c1769b3e-80e8-40f9-a501-91c25600f40c	4a305d5c-a900-42f4-8550-b2dca3605b83	MEMBER_ADDED	d342c559-016f-4526-a143-37edf648deb1	\N	2026-12-15 08:06:52.05983+00
c6bb6a71-07f6-4225-94e4-d0fc73f0f37f	c1769b3e-80e8-40f9-a501-91c25600f40c	4a305d5c-a900-42f4-8550-b2dca3605b83	MEMBER_ADDED	125b6aff-c5db-4226-9f54-750dfd3811b2	\N	2026-12-15 08:06:52.063927+00
66f5e054-573a-41af-9d27-458e9c3917ed	c1769b3e-80e8-40f9-a501-91c25600f40c	4a305d5c-a900-42f4-8550-b2dca3605b83	MEMBER_ADDED	86d6409e-47f9-465b-9b51-c21c3c4be328	\N	2026-12-15 08:06:52.0673+00
f69a031d-53a4-47fb-9d8a-8e34dc1bf464	c1769b3e-80e8-40f9-a501-91c25600f40c	4a305d5c-a900-42f4-8550-b2dca3605b83	LEADER_APPOINTED	d342c559-016f-4526-a143-37edf648deb1	\N	2026-12-15 08:06:52.088494+00
\.


--
-- Data for Name: team_member_payout_allocations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.team_member_payout_allocations (id, project_id, milestone_id, member_user_id, member_name, member_role, contribution_percentage, allocated_amount, remainder_absorbed, currency, created_by, created_at) FROM stdin;
6397d0da-3f55-46e8-ac5b-55dad4f79711	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	00000000-0000-4000-8000-000000000005	Trần Văn Talent Leader	TALENT_LEADER	40	8400000	0	VND	00000000-0000-4000-8000-000000000004	2026-12-15 08:06:42.771724+00
4833dd1a-7bf9-44dc-b258-de9810f5b8bf	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	00000000-0000-4000-8000-000000000006	Lê Thị Talent	TALENT	30	6300000	0	VND	00000000-0000-4000-8000-000000000004	2026-12-15 08:06:42.771724+00
167b0a40-cbb3-4167-949b-a3423a5c7a3f	f1dce056-f4c3-44b0-ac82-91784fa89908	d099a3df-f323-421e-935e-3f78322ce4ee	54fc58bc-af4e-4788-b084-b9c59bf23d90	Nguyễn Quốc Huy	TALENT	30	6300000	0	VND	00000000-0000-4000-8000-000000000004	2026-12-15 08:06:42.771724+00
7a3720e5-4f0e-42be-947b-ebd30cc3fc6e	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	00000000-0000-4000-8000-000000000005	Trần Văn Talent Leader	TALENT_LEADER	40	8400000	0	VND	00000000-0000-4000-8000-000000000004	2026-12-15 08:06:42.962849+00
415b8f4b-f242-455d-aafc-e2d1ee577469	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	00000000-0000-4000-8000-000000000006	Lê Thị Talent	TALENT	30	6300000	0	VND	00000000-0000-4000-8000-000000000004	2026-12-15 08:06:42.962849+00
d6032e83-e5c3-4fdc-8dbd-cbd9810be9d1	f1dce056-f4c3-44b0-ac82-91784fa89908	c59a11c6-56b5-4f87-af6b-626785faf504	54fc58bc-af4e-4788-b084-b9c59bf23d90	Nguyễn Quốc Huy	TALENT	30	6300000	0	VND	00000000-0000-4000-8000-000000000004	2026-12-15 08:06:42.962849+00
7c0f36bd-0517-4579-a1e5-b85ed841d64c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	9648bad2-83fa-4ed7-a29c-adc31aa24b82	Đặng Thành Long	TALENT_LEADER	40	7560000	0	VND	37911fdd-86e9-49ae-91af-0327a50269c2	2026-12-15 08:06:44.544681+00
c8e1d37d-73a5-4a19-9f24-08280f57f91a	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	77fb863f-2546-475a-8c39-e836b7f33eb9	Trần Gia Khang	TALENT	30	5670000	0	VND	37911fdd-86e9-49ae-91af-0327a50269c2	2026-12-15 08:06:44.544681+00
12fff486-6a17-465a-9ac2-b608aa964d3c	30fd31fa-8b0a-4461-92b2-4b2612ee4452	848a05c4-ab43-4dbc-b6ef-c332abccfd39	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	Huỳnh Thanh Trúc	TALENT	30	5670000	0	VND	37911fdd-86e9-49ae-91af-0327a50269c2	2026-12-15 08:06:44.544681+00
4d682a02-b3cd-42ee-b073-20ae4da3e979	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	9648bad2-83fa-4ed7-a29c-adc31aa24b82	Đặng Thành Long	TALENT_LEADER	40	7560000	0	VND	37911fdd-86e9-49ae-91af-0327a50269c2	2026-12-15 08:06:44.705405+00
163ae150-31d9-4803-8677-157de833966e	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	77fb863f-2546-475a-8c39-e836b7f33eb9	Trần Gia Khang	TALENT	30	5670000	0	VND	37911fdd-86e9-49ae-91af-0327a50269c2	2026-12-15 08:06:44.705405+00
f060ac91-3cbc-4afc-ba95-8684e1702d0a	30fd31fa-8b0a-4461-92b2-4b2612ee4452	5d6e8414-d454-42f5-918c-82544c998bcc	b0ded0ca-daf9-47f2-9de0-a55f5fadc722	Huỳnh Thanh Trúc	TALENT	30	5670000	0	VND	37911fdd-86e9-49ae-91af-0327a50269c2	2026-12-15 08:06:44.705405+00
85464a11-9936-4486-a3d0-1ce0bd8f40b9	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	349b9003-34d5-467d-bec6-5d8956f9784f	Lý Quang Minh	TALENT_LEADER	40	7280000	0	VND	321d6433-e607-4667-a5f6-efc2883b4972	2026-12-15 08:06:46.449157+00
8ac5aee9-58a4-4c9d-afc1-3c836a036b55	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	795646db-0dd3-4dc3-a14f-c188d998884d	Ngô Bảo Trâm	TALENT	30	5460000	0	VND	321d6433-e607-4667-a5f6-efc2883b4972	2026-12-15 08:06:46.449157+00
cffee890-c422-4ef9-8531-f536388494ee	db9805af-530d-4b40-9526-ac6babf1445e	16b43a8b-1434-4e17-a67b-31e6cbb66599	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	Trương Tấn Phát	TALENT	30	5460000	0	VND	321d6433-e607-4667-a5f6-efc2883b4972	2026-12-15 08:06:46.449157+00
1e3ddce2-150a-47bd-8d13-8f1ebe9cd4b3	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	349b9003-34d5-467d-bec6-5d8956f9784f	Lý Quang Minh	TALENT_LEADER	40	7280000	0	VND	321d6433-e607-4667-a5f6-efc2883b4972	2026-12-15 08:06:46.783273+00
65eb0534-fb13-4925-89f6-21e7e07052e6	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	795646db-0dd3-4dc3-a14f-c188d998884d	Ngô Bảo Trâm	TALENT	30	5460000	0	VND	321d6433-e607-4667-a5f6-efc2883b4972	2026-12-15 08:06:46.783273+00
d12e13bb-c1e1-4443-acea-455625de8835	db9805af-530d-4b40-9526-ac6babf1445e	27805fa7-89cb-41c7-92dc-1cd46cd0fc49	0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	Trương Tấn Phát	TALENT	30	5460000	0	VND	321d6433-e607-4667-a5f6-efc2883b4972	2026-12-15 08:06:46.783273+00
8059ba8e-ee70-4532-8c0c-2bc9ace54e22	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	3593bbad-3412-468c-8bb9-f0883f983215	Bùi Mạnh Tiến	TALENT_LEADER	40	7000000	0	VND	82e011a4-1303-4875-b474-9b0c4c055b72	2026-12-15 08:06:48.588495+00
0c73f1f0-6a45-4b55-89ff-ebb874402b9d	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	Cao Yến Nhi	TALENT	30	5250000	0	VND	82e011a4-1303-4875-b474-9b0c4c055b72	2026-12-15 08:06:48.588495+00
b18fa314-ad79-4b98-a2b0-06d04cd9ed17	4dee81bf-a8de-4094-81d6-74c0c8100443	b0d2736f-63a3-4b8f-a58d-4f3db778074d	2670a34f-b4a9-453f-b724-744ace4617c7	Dương Tiến Đạt	TALENT	30	5250000	0	VND	82e011a4-1303-4875-b474-9b0c4c055b72	2026-12-15 08:06:48.588495+00
c4e166fb-74d9-479f-a61f-44dadc5c3def	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	3593bbad-3412-468c-8bb9-f0883f983215	Bùi Mạnh Tiến	TALENT_LEADER	40	7000000	0	VND	82e011a4-1303-4875-b474-9b0c4c055b72	2026-12-15 08:06:48.767219+00
59bbab6c-33bf-4179-a558-e5f90368efc8	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	Cao Yến Nhi	TALENT	30	5250000	0	VND	82e011a4-1303-4875-b474-9b0c4c055b72	2026-12-15 08:06:48.767219+00
18c861b5-97f3-4346-a513-3497563192a5	4dee81bf-a8de-4094-81d6-74c0c8100443	6bb3510f-da99-408f-b1ae-9373f85f17dc	2670a34f-b4a9-453f-b724-744ace4617c7	Dương Tiến Đạt	TALENT	30	5250000	0	VND	82e011a4-1303-4875-b474-9b0c4c055b72	2026-12-15 08:06:48.767219+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, full_name, role, status, token_revoked_at, created_at, updated_at) FROM stdin;
00000000-0000-4000-8000-000000000007	locked@student.uth.edu.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	Tài khoản Bị Khóa	TALENT	LOCKED	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:30.66486+00
00000000-0000-4000-8000-000000000001	sysadmin@labodc.uth.edu.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	UTH System Administrator	SYSTEM_ADMIN	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:33.960721+00
00000000-0000-4000-8000-000000000002	labadmin@labodc.uth.edu.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	Lab ODC Administrator	LAB_ADMIN	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:34.092558+00
00000000-0000-4000-8000-000000000003	enterprise@company.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	Doanh nghiệp Đối tác UTH (Công ty A)	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:34.264332+00
00000000-0000-4000-8000-000000000008	enterprise2@company.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	Doanh nghiệp Đối tác B	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:34.406156+00
00000000-0000-4000-8000-000000000004	mentor@labodc.uth.edu.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	TS. Nguyễn Văn Mentor	MENTOR	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:34.52737+00
00000000-0000-4000-8000-000000000005	leader@student.uth.edu.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	Trần Văn Talent Leader	TALENT_LEADER	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:34.642554+00
00000000-0000-4000-8000-000000000006	talent@student.uth.edu.vn	$2a$10$N8uaGqEOmHEjBIS.gcHUL.94ITnZ659LNPATTT5vHFfhAbHdjrTei	Lê Thị Talent	TALENT	ACTIVE	\N	2026-12-15 08:06:30.66486+00	2026-12-15 08:06:34.752136+00
c292e95f-7695-41cc-8d6c-0124e6b66ee8	partner.fintech@benthanhcorp.vn	$2a$10$m0Dh05uYb1BGwIgNV5AjAefuTZ5xr4wyDcqmDQPK6zuGnalR59tzu	Công ty CP Công nghệ Tài chính Bến Thành	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:34.95238+00	2026-12-15 08:06:34.95238+00
6c17049e-2284-453a-8d2f-88a344d9b8c8	partner.medtech@saigoncare.vn	$2a$10$oPHN7aOKSVeNrIwWZz5pHODIWMLHKir5kDNwBVD5hodjpeH8sVzxu	Công ty TNHH Y tế Số Sài Gòn Care	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.088491+00	2026-12-15 08:06:35.088491+00
af388d18-fe06-4313-a804-a077e4aab2dd	partner.logistics@catlaismart.vn	$2a$10$X11RELa8nXvderjk7ml0nO68GGZ/WFqJ.jj6SHy3xJJcLzq4fS97e	Công ty CP Kho vận Thông minh Cát Lái	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.227746+00	2026-12-15 08:06:35.227746+00
f63e47d9-5d14-4c45-b520-e6d08c11385d	partner.edtech@vietlearn.vn	$2a$10$k5oTAZQsngB4ITrjAs0spuIt9w44.5VDwu5TolZWG6I.lIsGz214e	Công ty CP Giáo dục Công nghệ VietLearn	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.411076+00	2026-12-15 08:06:35.411076+00
8f0d2b08-c82f-4d2a-8f90-d25634ab138e	partner.energy@solarmekong.vn	$2a$10$X76NOO0w5L96L.LTTYibXeY0Ab6Xj8HWQeUA1FsqLybQEntact4e2	Công ty CP Năng lượng Mặt trời Mekong	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.55199+00	2026-12-15 08:06:35.55199+00
286942d5-254f-47f0-9e55-b13142c01b4a	partner.retail@omniplus.vn	$2a$10$jT.pPR7c9cqxVJaAEFBZJOy2fSaJsXDm4V53hzTO3UWxIxTC/gI3S	Công ty TNHH Bán lẻ Đa kênh OmniPlus	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.685235+00	2026-12-15 08:06:35.685235+00
879c1d32-f88f-4c58-87d5-2d21af1a2770	partner.pending@greenagri.vn	$2a$10$xiim7z4O.W.oYVNbxExQwuAX67EcsE5RpQer0snFWiCGkWmKOLXrS	Công ty TNHH AI Nông nghiệp Xanh	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.815077+00	2026-12-15 08:06:35.815077+00
b548b0a2-064b-4ddf-adce-86ae0e2d59b3	partner.pending2@urbansky.vn	$2a$10$Y3NW3DkHWl2KhX3Xob28VuwqFNn14N6DsNgsQZs5lcOERTGd7V3.u	Công ty TNHH Drone Kiểm định Hạ tầng UrbanSky	ENTERPRISE	ACTIVE	\N	2026-12-15 08:06:35.951316+00	2026-12-15 08:06:35.951316+00
3a0e9f6a-ba61-4a60-b20a-f7d4904cccb4	mentor.tran@labodc.uth.edu.vn	$2a$10$7yKErCJPZuTtewXgww6nUOomY9uOwg5Fm.tJ.vbLNyxYtFuGlbkdS	ThS. Trần Minh Hoàng	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.077199+00	2026-12-15 08:06:36.077199+00
4a305d5c-a900-42f4-8550-b2dca3605b83	mentor.pham@labodc.uth.edu.vn	$2a$10$LYlilftU5aQplYl4QWlwiuJphhNUI5B0tw/y36zERzBFJGBypgpGW	ThS. Phạm Thu Hà	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.194626+00	2026-12-15 08:06:36.194626+00
37911fdd-86e9-49ae-91af-0327a50269c2	mentor.le@labodc.uth.edu.vn	$2a$10$6mQZmeIP3Cbb37ijlT69c.InOPfb86uh9wiArFHqDYpvVQHwzGlHu	TS. Lê Quang Dũng	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.340601+00	2026-12-15 08:06:36.340601+00
321d6433-e607-4667-a5f6-efc2883b4972	mentor.vo@labodc.uth.edu.vn	$2a$10$vWbVK2L1L2xs9S7EVHiHI.RiouL2R125aonGzTsY1yszzuG/gztfK	ThS. Võ Thành Nhân	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.494478+00	2026-12-15 08:06:36.494478+00
82e011a4-1303-4875-b474-9b0c4c055b72	mentor.hoang@labodc.uth.edu.vn	$2a$10$76KjM/hZLpiJgYFJ8FLBMOEgbPZm2p8ohDKJUeSlvdZcdlhsRBhhq	TS. Hoàng Thị Kim Chi	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.618746+00	2026-12-15 08:06:36.618746+00
2133001b-ccc0-4d98-be57-ee48528f00fc	mentor.do@labodc.uth.edu.vn	$2a$10$j.62PzWSkp72mogkHdIkZOKx63ULn3/0ZEfeOLFOZcwUbESkQv9si	ThS. Đỗ Anh Khoa	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.77287+00	2026-12-15 08:06:36.77287+00
ea300cea-795f-4e38-9c4d-d745777eede6	mentor.bui@labodc.uth.edu.vn	$2a$10$DEIBbPcAjdF6EYjWfhsnBOuhd1gb2irpVcloShH4Dofsmp6boxxne	ThS. Bùi Xuân Trường	MENTOR	ACTIVE	\N	2026-12-15 08:06:36.922936+00	2026-12-15 08:06:36.922936+00
54fc58bc-af4e-4788-b084-b9c59bf23d90	sv.nguyenhuy@student.uth.edu.vn	$2a$10$ShQqGIWrfHMDqg7tzE7gs.jtJSI9j7qTP0VgzMVdtuXLjO2nxw2I2	Nguyễn Quốc Huy	TALENT	ACTIVE	\N	2026-12-15 08:06:37.09471+00	2026-12-15 08:06:37.09471+00
e2f2b52e-d4ae-461f-ba43-4dfd9212603e	sv.phamlinh@student.uth.edu.vn	$2a$10$3MubxmxBvU9IiP00Wq46hOEcu0mHFuFvR8EnXsU0u9fEY8oDYb0Fa	Phạm Ngọc Linh	TALENT	ACTIVE	\N	2026-12-15 08:06:37.241822+00	2026-12-15 08:06:37.241822+00
fef91cbf-a5df-4aa8-be3f-161a1b7b88ee	sv.vohoang@student.uth.edu.vn	$2a$10$5HknJ00gMMpPu.36.kOzcuPpduGPweovQqGOomdoPdMo8Zoa/Br72	Võ Hoàng Nam	TALENT_LEADER	ACTIVE	\N	2026-12-15 08:06:37.384203+00	2026-12-15 08:06:37.384203+00
21bd6fbf-4e3b-4af5-9b8f-f4f5353c5d1c	sv.doanthao@student.uth.edu.vn	$2a$10$Ute24aTbpQQ9Uv5d8V9zNOAFqcKLdNbFgGbPh.hH4Hyq7pJb3fISy	Đoàn Phương Thảo	TALENT	ACTIVE	\N	2026-12-15 08:06:37.52669+00	2026-12-15 08:06:37.52669+00
9648bad2-83fa-4ed7-a29c-adc31aa24b82	sv.danglong@student.uth.edu.vn	$2a$10$uDLwiQhOxa..gxIAIXvVnerpvm34EW/LWcSeJoNHUiUZdjmRBOLQy	Đặng Thành Long	TALENT_LEADER	ACTIVE	\N	2026-12-15 08:06:37.696184+00	2026-12-15 08:06:37.696184+00
77fb863f-2546-475a-8c39-e836b7f33eb9	sv.trankhang@student.uth.edu.vn	$2a$10$ZR2pTy36cRITHnsY4tn5R.HZBo5GLBqsqDLW/Us9vNM3tiSphXPlC	Trần Gia Khang	TALENT	ACTIVE	\N	2026-12-15 08:06:37.829945+00	2026-12-15 08:06:37.829945+00
b0ded0ca-daf9-47f2-9de0-a55f5fadc722	sv.huynhtruc@student.uth.edu.vn	$2a$10$wZUrY1YY.EoiZnOlIuX7beyNTxXM4m60o9h1rhE1m.KhIy1RirUpO	Huỳnh Thanh Trúc	TALENT	ACTIVE	\N	2026-12-15 08:06:37.975461+00	2026-12-15 08:06:37.975461+00
349b9003-34d5-467d-bec6-5d8956f9784f	sv.lyminh@student.uth.edu.vn	$2a$10$1tTFNYYk9wwojxKf6tUdseUbpsZKV5BZEqd2YmsRmVxraT.ElD7bm	Lý Quang Minh	TALENT_LEADER	ACTIVE	\N	2026-12-15 08:06:38.150782+00	2026-12-15 08:06:38.150782+00
795646db-0dd3-4dc3-a14f-c188d998884d	sv.ngotram@student.uth.edu.vn	$2a$10$QgzWCaYENTvSqHBWvuiQnuP.tzmUyG0OxLAISmzd28b7xDbACmZ7K	Ngô Bảo Trâm	TALENT	ACTIVE	\N	2026-12-15 08:06:38.331503+00	2026-12-15 08:06:38.331503+00
0e5e5d6e-74bf-4f32-a4ee-3ae9938ab439	sv.truongphat@student.uth.edu.vn	$2a$10$1TrLYUmx0cLly6pGiduGzeDcVqimrdTk/Hk8Q5o2cg66Lt3Wb9B1S	Trương Tấn Phát	TALENT	ACTIVE	\N	2026-12-15 08:06:38.540156+00	2026-12-15 08:06:38.540156+00
3593bbad-3412-468c-8bb9-f0883f983215	sv.buitien@student.uth.edu.vn	$2a$10$Jk7HE.zQ5VgGU.xbMrdSN.Mb40PheGS4j9IbpkG9wMIvk0CTYgSGW	Bùi Mạnh Tiến	TALENT_LEADER	ACTIVE	\N	2026-12-15 08:06:38.708034+00	2026-12-15 08:06:38.708034+00
5028831a-3ed5-4e5c-98e8-dbbd99bfdf34	sv.caonhi@student.uth.edu.vn	$2a$10$OM3ArtuUfhNGTIlqwcm1tu8Sfal0tpCMLOTtq5brIqP920.UbJYF2	Cao Yến Nhi	TALENT	ACTIVE	\N	2026-12-15 08:06:38.933645+00	2026-12-15 08:06:38.933645+00
2670a34f-b4a9-453f-b724-744ace4617c7	sv.duongdat@student.uth.edu.vn	$2a$10$xMCKq/1Zn2BE3MFbEGsIj.Etrui4t2ySS.xLQ8PIXQQwlBdovIbNS	Dương Tiến Đạt	TALENT	ACTIVE	\N	2026-12-15 08:06:39.089899+00	2026-12-15 08:06:39.089899+00
e763994d-5756-4fdb-995a-802296ed99f2	sv.vuhai@student.uth.edu.vn	$2a$10$rr5hik9v3DlAZYfpo2hCG.SZDbBZUnkPDbD41VdRlfCi3bupe8DX.	Vũ Ngọc Hải	TALENT	ACTIVE	\N	2026-12-15 08:06:39.260844+00	2026-12-15 08:06:39.260844+00
4eb250b1-a527-4f0d-b8bd-d6c49ffe2ab5	sv.phanvy@student.uth.edu.vn	$2a$10$dhM094F5ncNu4A0ZUu.ZFOQUrlf1.oUegeS9NmaTYFpqMvMLM2i9u	Phan Khánh Vy	TALENT	ACTIVE	\N	2026-12-15 08:06:39.503941+00	2026-12-15 08:06:39.503941+00
42be3486-9e99-4794-9f1d-61d8ee66804b	sv.maihoang@student.uth.edu.vn	$2a$10$rUhflaG2zPezxl.l5rfL.ebmZDoWKIeYzgXAZisBtcl05XoJThwFm	Mai Huy Hoàng	TALENT	ACTIVE	\N	2026-12-15 08:06:39.772696+00	2026-12-15 08:06:39.772696+00
c0c0fddf-534e-4a25-9237-1bf97b2091d8	sv.tothanh@student.uth.edu.vn	$2a$10$Btv71.PDtlAtgBl5ghoIr.ISVcgZEntZGEDID8tUoHiXNw6nyeKcW	Tô Vĩnh Thành	TALENT	ACTIVE	\N	2026-12-15 08:06:39.973985+00	2026-12-15 08:06:39.973985+00
2216a28d-5d5a-4e92-9b7c-2ec9dfd3275a	sv.dinhanh@student.uth.edu.vn	$2a$10$Nd4/TOYl1HxaSAFRjZJqbeZMgHP0VwBWa8QoC0jOPPyPx896tRw2S	Đinh Lan Anh	TALENT	ACTIVE	\N	2026-12-15 08:06:40.107723+00	2026-12-15 08:06:40.107723+00
a1c951f1-5f69-4c92-914f-544716bb7db0	sv.luuduc@student.uth.edu.vn	$2a$10$TQri7NaVzg3csZwzwR2rNeQEjE8y3gmm4qYqLnnCuUOt.A1zfud2q	Lưu Minh Đức	TALENT	ACTIVE	\N	2026-12-15 08:06:40.26403+00	2026-12-15 08:06:40.26403+00
d342c559-016f-4526-a143-37edf648deb1	sv.chautam@student.uth.edu.vn	$2a$10$IoHuuu5VA0o60EO3NhUgjOs4BkjlITgWwnD2O0Vmw8GDpBTNnHrNu	Châu Mỹ Tâm	TALENT	ACTIVE	\N	2026-12-15 08:06:40.438733+00	2026-12-15 08:06:40.438733+00
125b6aff-c5db-4226-9f54-750dfd3811b2	sv.hophuc@student.uth.edu.vn	$2a$10$xQhSsDAAMm3RnEWxnCP6/eo84twiA1YYvAFkQ/4kx/TM0Y98hp97i	Hồ Thiên Phúc	TALENT	ACTIVE	\N	2026-12-15 08:06:40.618002+00	2026-12-15 08:06:40.618002+00
86d6409e-47f9-465b-9b51-c21c3c4be328	sv.lamkiet@student.uth.edu.vn	$2a$10$z.hL5Gd15cf/8WQlNUnjsOBKmDqwSP3Dxrh9R4A43q1kITmhrUbqe	Lâm Tuấn Kiệt	TALENT	ACTIVE	\N	2026-12-15 08:06:40.826002+00	2026-12-15 08:06:40.826002+00
1f30549f-954c-4aa4-b363-8c80d7b07797	sv.taquynh@student.uth.edu.vn	$2a$10$oxVFrg0geDNZKw.EKvJuWuihVC3Ab6Zl2b5NYc7wU8ldPNFMz7ecK	Tạ Như Quỳnh	TALENT	ACTIVE	\N	2026-12-15 08:06:41.003374+00	2026-12-15 08:06:41.003374+00
\.


--
-- Name: project_teams PK_01a9679008fec32d42fe331ff10; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_teams
    ADD CONSTRAINT "PK_01a9679008fec32d42fe331ff10" PRIMARY KEY (id);


--
-- Name: project_milestones PK_0c561300a12c6ba3ad793dff4b8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_milestones
    ADD CONSTRAINT "PK_0c561300a12c6ba3ad793dff4b8" PRIMARY KEY (id);


--
-- Name: file_access_history PK_13e930c9698ec3611990a8d7570; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.file_access_history
    ADD CONSTRAINT "PK_13e930c9698ec3611990a8d7570" PRIMARY KEY (id);


--
-- Name: mentor_project_assignments PK_1403b94197d150ffe54e56b274b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mentor_project_assignments
    ADD CONSTRAINT "PK_1403b94197d150ffe54e56b274b" PRIMARY KEY (project_id);


--
-- Name: payment_orders PK_158dd178010c39759305293a149; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_orders
    ADD CONSTRAINT "PK_158dd178010c39759305293a149" PRIMARY KEY (id);


--
-- Name: progress_reports PK_175179020a43d5ec75ab1d6a04f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.progress_reports
    ADD CONSTRAINT "PK_175179020a43d5ec75ab1d6a04f" PRIMARY KEY (id);


--
-- Name: system_runtime_configs PK_1ba2f34e61ef7d40f2e665ac323; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_runtime_configs
    ADD CONSTRAINT "PK_1ba2f34e61ef7d40f2e665ac323" PRIMARY KEY (key);


--
-- Name: mentor_assignment_history PK_3ffd1c47788c6a4b6bd93764ab8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mentor_assignment_history
    ADD CONSTRAINT "PK_3ffd1c47788c6a4b6bd93764ab8" PRIMARY KEY (id);


--
-- Name: disbursement_payout_orders PK_47fba0e96db0acd591cfacb5c2a; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.disbursement_payout_orders
    ADD CONSTRAINT "PK_47fba0e96db0acd591cfacb5c2a" PRIMARY KEY (id);


--
-- Name: talent_evaluations PK_4ef611f85ff3451092e84154146; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talent_evaluations
    ADD CONSTRAINT "PK_4ef611f85ff3451092e84154146" PRIMARY KEY (id);


--
-- Name: project_settlement_reports PK_50fa19898e67db1ecc532c5683e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_settlement_reports
    ADD CONSTRAINT "PK_50fa19898e67db1ecc532c5683e" PRIMARY KEY (id);


--
-- Name: project_closure_dossiers PK_576b14fb401fd149c8a12121933; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_closure_dossiers
    ADD CONSTRAINT "PK_576b14fb401fd149c8a12121933" PRIMARY KEY (id);


--
-- Name: application_state_history PK_5971bd6c7832ca2717bc53a4b42; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.application_state_history
    ADD CONSTRAINT "PK_5971bd6c7832ca2717bc53a4b42" PRIMARY KEY (id);


--
-- Name: system_governance_logs PK_5c174999da5628e47c2081db19f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_governance_logs
    ADD CONSTRAINT "PK_5c174999da5628e47c2081db19f" PRIMARY KEY (id);


--
-- Name: financial_dispute_tickets PK_5d1c8ddbe810ed86eeb7b5cc7ce; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.financial_dispute_tickets
    ADD CONSTRAINT "PK_5d1c8ddbe810ed86eeb7b5cc7ce" PRIMARY KEY (id);


--
-- Name: disbursement_allocations PK_5e7e13467f64eac75147c709471; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.disbursement_allocations
    ADD CONSTRAINT "PK_5e7e13467f64eac75147c709471" PRIMARY KEY (id);


--
-- Name: projects PK_6271df0a7aed1d6c0691ce6ac50; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY (id);


--
-- Name: report_state_events PK_627f650074d46f417aeee14b08d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.report_state_events
    ADD CONSTRAINT "PK_627f650074d46f417aeee14b08d" PRIMARY KEY (id);


--
-- Name: system_governance_accounts PK_6b5fd532980fabba4687d23d1e3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_governance_accounts
    ADD CONSTRAINT "PK_6b5fd532980fabba4687d23d1e3" PRIMARY KEY (user_id);


--
-- Name: task_state_events PK_6c680d64c7d6c39cd567357c912; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.task_state_events
    ADD CONSTRAINT "PK_6c680d64c7d6c39cd567357c912" PRIMARY KEY (id);


--
-- Name: file_assets PK_6e7152202cfe8068f9b35048896; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.file_assets
    ADD CONSTRAINT "PK_6e7152202cfe8068f9b35048896" PRIMARY KEY (id);


--
-- Name: ledger_entries PK_6efcb84411d3f08b08450ae75d5; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT "PK_6efcb84411d3f08b08450ae75d5" PRIMARY KEY (id);


--
-- Name: payment_webhook_events PK_750875e71d97974be92cee813ba; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_webhook_events
    ADD CONSTRAINT "PK_750875e71d97974be92cee813ba" PRIMARY KEY (id);


--
-- Name: system_admin_records PK_85bb1da2d4a8eaecae5ea80a5f8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_admin_records
    ADD CONSTRAINT "PK_85bb1da2d4a8eaecae5ea80a5f8" PRIMARY KEY (id);


--
-- Name: team_member_payout_allocations PK_900fcb31dc734812b191196a0ac; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_member_payout_allocations
    ADD CONSTRAINT "PK_900fcb31dc734812b191196a0ac" PRIMARY KEY (id);


--
-- Name: applications PK_938c0a27255637bde919591888f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT "PK_938c0a27255637bde919591888f" PRIMARY KEY (id);


--
-- Name: mentor_invitations PK_9750e50ab25c27923bad6018da2; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mentor_invitations
    ADD CONSTRAINT "PK_9750e50ab25c27923bad6018da2" PRIMARY KEY (id);


--
-- Name: project_change_requests PK_9df827633d28ed6adcb97962aec; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_change_requests
    ADD CONSTRAINT "PK_9df827633d28ed6adcb97962aec" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: project_audit_logs PK_a49e044f704b6e238f33576073e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_audit_logs
    ADD CONSTRAINT "PK_a49e044f704b6e238f33576073e" PRIMARY KEY (id);


--
-- Name: project_tasks PK_b1b6204912a6f44133df3a4518b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_tasks
    ADD CONSTRAINT "PK_b1b6204912a6f44133df3a4518b" PRIMARY KEY (id);


--
-- Name: team_allocation_proposals PK_b994d66b7434b3bfb061d313ffc; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_allocation_proposals
    ADD CONSTRAINT "PK_b994d66b7434b3bfb061d313ffc" PRIMARY KEY (id);


--
-- Name: auth_audit_logs PK_be11d76bd32256469e1a14a97db; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_audit_logs
    ADD CONSTRAINT "PK_be11d76bd32256469e1a14a97db" PRIMARY KEY (id);


--
-- Name: talent_profiles PK_c5735de7605665c0d137fe045fa; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talent_profiles
    ADD CONSTRAINT "PK_c5735de7605665c0d137fe045fa" PRIMARY KEY (user_id);


--
-- Name: contributions PK_ca2b4f39eb9e32a61278c711f79; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contributions
    ADD CONSTRAINT "PK_ca2b4f39eb9e32a61278c711f79" PRIMARY KEY (id);


--
-- Name: application_review_events PK_dac6e4ef3d16746aa672eea61dc; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.application_review_events
    ADD CONSTRAINT "PK_dac6e4ef3d16746aa672eea61dc" PRIMARY KEY (id);


--
-- Name: enterprise_profiles PK_ed347c3fa667bf48b581f29dd2b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enterprise_profiles
    ADD CONSTRAINT "PK_ed347c3fa667bf48b581f29dd2b" PRIMARY KEY (id);


--
-- Name: team_audit_events PK_ed95ce3b9f8ee0a2751f6af9fd1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_audit_events
    ADD CONSTRAINT "PK_ed95ce3b9f8ee0a2751f6af9fd1" PRIMARY KEY (id);


--
-- Name: payment_webhook_events UQ_011644f3a0a872733be53ebec1f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_webhook_events
    ADD CONSTRAINT "UQ_011644f3a0a872733be53ebec1f" UNIQUE (idempotency_key);


--
-- Name: payment_orders UQ_1ed4287c6f2f92f5d51953a7b89; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_orders
    ADD CONSTRAINT "UQ_1ed4287c6f2f92f5d51953a7b89" UNIQUE (order_code);


--
-- Name: project_closure_dossiers UQ_2e3a5381c9894fabbc6b26d082c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_closure_dossiers
    ADD CONSTRAINT "UQ_2e3a5381c9894fabbc6b26d082c" UNIQUE (project_id);


--
-- Name: financial_dispute_tickets UQ_2ec61a0d5c7e5a4d70bf5215131; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.financial_dispute_tickets
    ADD CONSTRAINT "UQ_2ec61a0d5c7e5a4d70bf5215131" UNIQUE (code);


--
-- Name: enterprise_profiles UQ_35d168bd386baa81557b209aa0e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enterprise_profiles
    ADD CONSTRAINT "UQ_35d168bd386baa81557b209aa0e" UNIQUE (tax_code);


--
-- Name: project_closure_dossiers UQ_4aa49f93e8462e33c95ca62730f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_closure_dossiers
    ADD CONSTRAINT "UQ_4aa49f93e8462e33c95ca62730f" UNIQUE (dossier_code);


--
-- Name: file_assets UQ_5d094e4b98bc628431cf262bdee; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.file_assets
    ADD CONSTRAINT "UQ_5d094e4b98bc628431cf262bdee" UNIQUE (cloudinary_public_id);


--
-- Name: project_milestones UQ_6f0de6bb441be35361b5f04311c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_milestones
    ADD CONSTRAINT "UQ_6f0de6bb441be35361b5f04311c" UNIQUE (order_code);


--
-- Name: project_teams UQ_8e02f911192897094a081e6823b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_teams
    ADD CONSTRAINT "UQ_8e02f911192897094a081e6823b" UNIQUE (project_id);


--
-- Name: users UQ_97672ac88f789774dd47f7c8be3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email);


--
-- Name: project_change_requests UQ_cb54f2631956d0e3a5dc42b9191; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_change_requests
    ADD CONSTRAINT "UQ_cb54f2631956d0e3a5dc42b9191" UNIQUE (code);


--
-- Name: projects UQ_d95a87318392465ab663a32cc4f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT "UQ_d95a87318392465ab663a32cc4f" UNIQUE (code);


--
-- Name: enterprise_profiles UQ_e9a521e1d3eb4d1da47a0142b3a; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enterprise_profiles
    ADD CONSTRAINT "UQ_e9a521e1d3eb4d1da47a0142b3a" UNIQUE (owner_user_id);


--
-- Name: talent_profiles UQ_f03d891ee27175404c712999654; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talent_profiles
    ADD CONSTRAINT "UQ_f03d891ee27175404c712999654" UNIQUE (student_id);


--
-- Name: IDX_011644f3a0a872733be53ebec1; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_011644f3a0a872733be53ebec1" ON public.payment_webhook_events USING btree (idempotency_key);


--
-- Name: IDX_01620b46973f9dd61d8bd92872; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_01620b46973f9dd61d8bd92872" ON public.progress_reports USING btree (project_id);


--
-- Name: IDX_01ea752e76d6b87146638d4c51; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_01ea752e76d6b87146638d4c51" ON public.financial_dispute_tickets USING btree (milestone_id);


--
-- Name: IDX_03c82619d37f3e241bc77cbcca; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_03c82619d37f3e241bc77cbcca" ON public.projects USING btree (owner_user_id);


--
-- Name: IDX_0f68daceccb038943f156ee2c1; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_0f68daceccb038943f156ee2c1" ON public.disbursement_allocations USING btree (milestone_id);


--
-- Name: IDX_15a62bc0773f1aad781132beac; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_15a62bc0773f1aad781132beac" ON public.ledger_entries USING btree (project_id);


--
-- Name: IDX_195e4ab3a0c3d55aa2d1e35a3b; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_195e4ab3a0c3d55aa2d1e35a3b" ON public.applications USING btree (project_id);


--
-- Name: IDX_1974f0066f8125ca1d548f524d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_1974f0066f8125ca1d548f524d" ON public.contributions USING btree (user_id);


--
-- Name: IDX_1ed4287c6f2f92f5d51953a7b8; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_1ed4287c6f2f92f5d51953a7b8" ON public.payment_orders USING btree (order_code);


--
-- Name: IDX_2053cdc665a9ccffa9a27e801b; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_2053cdc665a9ccffa9a27e801b" ON public.project_change_requests USING btree (project_id);


--
-- Name: IDX_2e3a5381c9894fabbc6b26d082; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_2e3a5381c9894fabbc6b26d082" ON public.project_closure_dossiers USING btree (project_id);


--
-- Name: IDX_2ec61a0d5c7e5a4d70bf521513; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_2ec61a0d5c7e5a4d70bf521513" ON public.financial_dispute_tickets USING btree (code);


--
-- Name: IDX_342dbd93a2c668d4f8448af490; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_342dbd93a2c668d4f8448af490" ON public.payment_orders USING btree (project_id);


--
-- Name: IDX_35d168bd386baa81557b209aa0; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_35d168bd386baa81557b209aa0" ON public.enterprise_profiles USING btree (tax_code);


--
-- Name: IDX_3c91f2092c73a48c0b56d5b95d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3c91f2092c73a48c0b56d5b95d" ON public.disbursement_allocations USING btree (project_id);


--
-- Name: IDX_4072d2ff8e9ee23e9e03e5f672; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_4072d2ff8e9ee23e9e03e5f672" ON public.project_milestones USING btree (project_id);


--
-- Name: IDX_43326bdcbcafb418158e6d204c; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_43326bdcbcafb418158e6d204c" ON public.application_state_history USING btree (application_id);


--
-- Name: IDX_480032bb717e2700f05f02688c; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_480032bb717e2700f05f02688c" ON public.system_admin_records USING btree (kind);


--
-- Name: IDX_48268f493bbf70ef7ff1e98908; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_48268f493bbf70ef7ff1e98908" ON public.team_allocation_proposals USING btree (team_id);


--
-- Name: IDX_48c2f4146cbf1a93bab50a48dc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_48c2f4146cbf1a93bab50a48dc" ON public.team_member_payout_allocations USING btree (project_id);


--
-- Name: IDX_4aa49f93e8462e33c95ca62730; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_4aa49f93e8462e33c95ca62730" ON public.project_closure_dossiers USING btree (dossier_code);


--
-- Name: IDX_50f96cd0c03e78ed51687fcf32; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_50f96cd0c03e78ed51687fcf32" ON public.team_member_payout_allocations USING btree (milestone_id);


--
-- Name: IDX_5d094e4b98bc628431cf262bde; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_5d094e4b98bc628431cf262bde" ON public.file_assets USING btree (cloudinary_public_id);


--
-- Name: IDX_5d66a4f1b9b361fdb4e92e8e82; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5d66a4f1b9b361fdb4e92e8e82" ON public.file_access_history USING btree (file_id);


--
-- Name: IDX_6088f7175e91072a0bac68d754; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_6088f7175e91072a0bac68d754" ON public.file_assets USING btree (task_id);


--
-- Name: IDX_62b6a70490a035103c8fd62125; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_62b6a70490a035103c8fd62125" ON public.task_state_events USING btree (target_id);


--
-- Name: IDX_632f9e29f27acda8f6407c9abd; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_632f9e29f27acda8f6407c9abd" ON public.report_state_events USING btree (report_id);


--
-- Name: IDX_68b008b46d5c9f1b49ae92b6f1; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_68b008b46d5c9f1b49ae92b6f1" ON public.project_tasks USING btree (project_id);


--
-- Name: IDX_6f0de6bb441be35361b5f04311; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_6f0de6bb441be35361b5f04311" ON public.project_milestones USING btree (order_code);


--
-- Name: IDX_7d05e3362e760d66e66b7b4dce; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_7d05e3362e760d66e66b7b4dce" ON public.project_settlement_reports USING btree (project_id);


--
-- Name: IDX_84321847d73c10f201359e112a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_84321847d73c10f201359e112a" ON public.file_assets USING btree (report_id);


--
-- Name: IDX_85efd695a5b8bfc3577105d2eb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_85efd695a5b8bfc3577105d2eb" ON public.application_review_events USING btree (application_id);


--
-- Name: IDX_8e02f911192897094a081e6823; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_8e02f911192897094a081e6823" ON public.project_teams USING btree (project_id);


--
-- Name: IDX_95c89251e967da449d0a9c9b8f; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_95c89251e967da449d0a9c9b8f" ON public.disbursement_payout_orders USING btree (milestone_id);


--
-- Name: IDX_97672ac88f789774dd47f7c8be; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_97672ac88f789774dd47f7c8be" ON public.users USING btree (email);


--
-- Name: IDX_9d78fa14fe3e7d78b7e092a3c2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_9d78fa14fe3e7d78b7e092a3c2" ON public.mentor_assignment_history USING btree (project_id);


--
-- Name: IDX_a27865a7be17886e3088f4a650; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a27865a7be17886e3088f4a650" ON public.projects USING btree (status);


--
-- Name: IDX_bad1a6e6b0706fb1906247dbcb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_bad1a6e6b0706fb1906247dbcb" ON public.disbursement_payout_orders USING btree (project_id);


--
-- Name: IDX_c08b274048c786c6e9fa8be940; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_c08b274048c786c6e9fa8be940" ON public.mentor_invitations USING btree (mentor_user_id);


--
-- Name: IDX_c42c059bec98bbf2ddabae27d1; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_c42c059bec98bbf2ddabae27d1" ON public.contributions USING btree (project_id);


--
-- Name: IDX_c93ab38de62e5a04484642db2d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_c93ab38de62e5a04484642db2d" ON public.talent_evaluations USING btree (project_id);


--
-- Name: IDX_cb54f2631956d0e3a5dc42b919; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_cb54f2631956d0e3a5dc42b919" ON public.project_change_requests USING btree (code);


--
-- Name: IDX_d8127a29530f276b19cf563a44; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_d8127a29530f276b19cf563a44" ON public.mentor_project_assignments USING btree (mentor_user_id);


--
-- Name: IDX_d949f5539250aaa8bba14cf79e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_d949f5539250aaa8bba14cf79e" ON public.ledger_entries USING btree (milestone_id);


--
-- Name: IDX_d95a87318392465ab663a32cc4; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_d95a87318392465ab663a32cc4" ON public.projects USING btree (code);


--
-- Name: IDX_dd39dff186b16ee565edefb23d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_dd39dff186b16ee565edefb23d" ON public.team_allocation_proposals USING btree (project_id);


--
-- Name: IDX_e06f09fc50f7218a58270e5d55; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e06f09fc50f7218a58270e5d55" ON public.applications USING btree (applicant_user_id);


--
-- Name: IDX_e4f0fc29e48886c615f9b88c2d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e4f0fc29e48886c615f9b88c2d" ON public.talent_evaluations USING btree (subject_user_id);


--
-- Name: IDX_e63914a5045232ff60254af6f2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e63914a5045232ff60254af6f2" ON public.financial_dispute_tickets USING btree (project_id);


--
-- Name: IDX_e896120bbc1b35d7fcb8dd81e9; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e896120bbc1b35d7fcb8dd81e9" ON public.mentor_invitations USING btree (project_id);


--
-- Name: IDX_e9a521e1d3eb4d1da47a0142b3; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_e9a521e1d3eb4d1da47a0142b3" ON public.enterprise_profiles USING btree (owner_user_id);


--
-- Name: IDX_ecb3793180c14ea46bbe815cff; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_ecb3793180c14ea46bbe815cff" ON public.team_audit_events USING btree (team_id);


--
-- Name: IDX_eda1019f6a530b5aceb6ea5a70; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_eda1019f6a530b5aceb6ea5a70" ON public.project_audit_logs USING btree (project_id);


--
-- Name: IDX_f03d891ee27175404c71299965; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_f03d891ee27175404c71299965" ON public.talent_profiles USING btree (student_id);


--
-- Name: IDX_f6b7a8ecb4453c8bc30ea0e2af; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_f6b7a8ecb4453c8bc30ea0e2af" ON public.project_tasks USING btree (team_id);


--
-- Name: IDX_fd60b050be36015b7758a64266; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_fd60b050be36015b7758a64266" ON public.file_assets USING btree (owner_user_id);


--
-- PostgreSQL database dump complete
--

\unrestrict v6nNTIOzUxXfdgaaQl6vzXHQ6aHJy08Yu2e03FKFwInfKItpTxdmlz49aDoY0BF

