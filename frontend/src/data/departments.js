export const DEPARTMENTS = {
    Engineering: ['Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'QA Engineer', 'Engineering Manager'],
    'Human Resources': ['HR Executive', 'HR Manager', 'Recruiter', 'Talent Acquisition Lead', 'Payroll Specialist'],
    Finance: ['Accountant', 'Financial Analyst', 'Finance Manager', 'Auditor', 'Accounts Executive'],
    Sales: ['Sales Executive', 'Sales Manager', 'Business Development Executive', 'Account Manager'],
    Marketing: ['Marketing Executive', 'Digital Marketer', 'Content Writer', 'SEO Specialist', 'Marketing Manager'],
    Operations: ['Operations Executive', 'Operations Manager', 'Logistics Coordinator', 'Supply Chain Analyst'],
    'Customer Support': ['Support Executive', 'Support Team Lead', 'Customer Success Manager'],
    'IT & Infrastructure': ['System Administrator', 'Network Engineer', 'IT Support Technician', 'Security Analyst', 'Cloud Engineer'],
    Product: ['Product Manager', 'Product Analyst', 'Business Analyst', 'Project Manager'],
    Design: ['UI/UX Designer', 'Graphic Designer', 'Product Designer'],
    Legal: ['Legal Advisor', 'Compliance Officer', 'Paralegal'],
    Administration: ['Office Administrator', 'Executive Assistant', 'Receptionist'],
};

export const DEPARTMENT_NAMES = Object.keys(DEPARTMENTS);

// Every role once, sorted. Used when the department is custom (not in the list above).
export const ALL_ROLES = [...new Set(Object.values(DEPARTMENTS).flat())].sort();