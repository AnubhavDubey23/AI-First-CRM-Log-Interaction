-- HCP CRM Database Schema

CREATE TABLE IF NOT EXISTS hcps (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    specialty VARCHAR(255),
    territory VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    institution VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interactions (
    id SERIAL PRIMARY KEY,
    hcp_id INTEGER REFERENCES hcps(id) ON DELETE SET NULL,
    hcp_name VARCHAR(255),
    interaction_type VARCHAR(100) NOT NULL DEFAULT 'Meeting',
    interaction_date DATE NOT NULL,
    interaction_time TIME,
    attendees TEXT,
    topics_discussed TEXT,
    materials_shared JSONB DEFAULT '[]',
    samples_distributed JSONB DEFAULT '[]',
    sentiment VARCHAR(50) DEFAULT 'Neutral',
    outcomes TEXT,
    follow_up_actions TEXT,
    ai_summary TEXT,
    ai_suggested_followups JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS materials (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    description TEXT
);

CREATE TABLE IF NOT EXISTS samples (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    quantity INTEGER DEFAULT 0
);

-- Seed HCPs
INSERT INTO hcps (name, specialty, territory, email, institution) VALUES
('Dr. Arjun Sharma', 'Oncologist', 'North Delhi', 'a.sharma@aiims.edu', 'AIIMS Delhi'),
('Dr. Priya Mehta', 'Cardiologist', 'South Mumbai', 'p.mehta@kem.edu', 'KEM Hospital'),
('Dr. Ravi Nair', 'Neurologist', 'Bengaluru Central', 'r.nair@nimhans.edu', 'NIMHANS'),
('Dr. Sunita Verma', 'Endocrinologist', 'Pune West', 's.verma@ruby.edu', 'Ruby Hall Clinic'),
('Dr. Anil Kapoor', 'Pulmonologist', 'Hyderabad', 'a.kapoor@care.edu', 'CARE Hospitals')
ON CONFLICT DO NOTHING;

-- Seed materials
INSERT INTO materials (name, type, description) VALUES
('OncoBoost Brochure', 'Brochure', 'Product efficacy data for OncoBoost Phase III'),
('Clinical Trial Summary', 'Document', 'Summary of Phase III trial results'),
('Product Monograph', 'Document', 'Full product monograph for HCP reference')
ON CONFLICT DO NOTHING;

-- Seed samples
INSERT INTO samples (name, dosage, quantity) VALUES
('OncoBoost 100mg', '100mg tablet', 10),
('OncoBoost 50mg', '50mg tablet', 20),
('CardioPlus 5mg', '5mg capsule', 15)
ON CONFLICT DO NOTHING;
