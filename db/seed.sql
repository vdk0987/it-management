-- Fictional data. Dates are relative to today (IST). Run after schema.sql.
INSERT INTO employees (employee_id,employee_name,email,department,employment_status) VALUES
('EMP001','Asha Verma','asha@example.com','Engineering','Active'),
('EMP002','Rohan Das','rohan@example.com','Engineering','Active'),
('EMP003','Meera Iyer','meera@example.com','Finance','Active'),
('EMP004','Kabir Shah','kabir@example.com','Sales','Active'),
('EMP005','Nisha Rao','nisha@example.com','Operations','Active'),
('EMP006','Dev Menon','dev@example.com','Sales','Inactive');
INSERT INTO assets (asset_code,asset_name,asset_category,brand,model,serial_number,purchase_date,purchase_price,warranty_expiry_date,asset_status,assigned_employee_id) VALUES
('AST001','Dev Laptop 1','Laptop','Dell','Latitude 5440','SN-DEMO-0001',(now() AT TIME ZONE 'Asia/Kolkata')::date - 400,82000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 330,'Assigned',(SELECT id FROM employees WHERE employee_id='EMP001')),
('AST002','Dev Laptop 2','Laptop','Lenovo','ThinkPad E14','SN-DEMO-0002',(now() AT TIME ZONE 'Asia/Kolkata')::date - 710,74000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 20,'Assigned',(SELECT id FROM employees WHERE employee_id='EMP002')),
('AST003','Spare Laptop','Laptop','HP','ProBook 450','SN-DEMO-0003',(now() AT TIME ZONE 'Asia/Kolkata')::date - 200,68000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 530,'Available',NULL),
('AST004','Finance Desktop','Desktop','HP','EliteDesk 800','SN-DEMO-0004',(now() AT TIME ZONE 'Asia/Kolkata')::date - 900,56000,(now() AT TIME ZONE 'Asia/Kolkata')::date - 170,'Assigned',(SELECT id FROM employees WHERE employee_id='EMP003')),
('AST005','Sales Phone','Mobile Phone','Samsung','Galaxy A55','SN-DEMO-0005',(now() AT TIME ZONE 'Asia/Kolkata')::date - 350,36000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 15,'Assigned',(SELECT id FROM employees WHERE employee_id='EMP004')),
('AST006','Monitor 27in','Monitor','LG','27UP600','SN-DEMO-0006',(now() AT TIME ZONE 'Asia/Kolkata')::date - 340,27000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 25,'Available',NULL),
('AST007','Office Router','Networking Equipment','Cisco','RV340','SN-DEMO-0007',(now() AT TIME ZONE 'Asia/Kolkata')::date - 500,22000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 230,'Available',NULL),
('AST008','Old Switch','Networking Equipment','D-Link','DGS-1016','SN-DEMO-0008',(now() AT TIME ZONE 'Asia/Kolkata')::date - 1500,9000,(now() AT TIME ZONE 'Asia/Kolkata')::date - 400,'Retired',NULL),
('AST009','Wireless Kit','Accessories','Logitech','MK545','SN-DEMO-0009',(now() AT TIME ZONE 'Asia/Kolkata')::date - 120,4500,(now() AT TIME ZONE 'Asia/Kolkata')::date + 240,'Under Maintenance',NULL),
('AST010','Projector','Other','Epson','EB-X06','SN-DEMO-0010',(now() AT TIME ZONE 'Asia/Kolkata')::date - 720,45000,(now() AT TIME ZONE 'Asia/Kolkata')::date + 10,'Under Maintenance',NULL);
INSERT INTO subscriptions (subscription_name,service_provider,subscription_category,subscription_cost,billing_cycle,subscription_start_date,next_renewal_date,total_licenses,used_licenses,subscription_status,auto_renewal) VALUES
('Google Workspace','Google','Productivity Software',10000,'Monthly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 300,(now() AT TIME ZONE 'Asia/Kolkata')::date + 8,20,12,'Active',TRUE),
('GitHub Team','GitHub','Developer Tools',24000,'Yearly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 340,(now() AT TIME ZONE 'Asia/Kolkata')::date + 25,25,22,'Active',TRUE),
('Cloud Hosting','AWS','Cloud Infrastructure',30000,'Quarterly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 80,(now() AT TIME ZONE 'Asia/Kolkata')::date + 12,10,9,'Active',FALSE),
('AI API Credits','Anthropic','Artificial Intelligence',15000,'Monthly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 100,(now() AT TIME ZONE 'Asia/Kolkata')::date + 45,10,3,'Active',FALSE),
('Endpoint Security','Sophos','Security',36000,'Half-Yearly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 120,(now() AT TIME ZONE 'Asia/Kolkata')::date + 60,30,11,'Active',TRUE),
('Company Domain','GoDaddy','Domain and Hosting',1800,'Yearly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 200,(now() AT TIME ZONE 'Asia/Kolkata')::date + 165,1,1,'Active',TRUE),
('Team Chat','Slack','Communication',8000,'Monthly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 400,(now() AT TIME ZONE 'Asia/Kolkata')::date + 28,40,35,'Active',TRUE),
('Old CRM','Zoho','Other',12000,'Quarterly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 500,(now() AT TIME ZONE 'Asia/Kolkata')::date - 30,15,4,'Cancelled',FALSE),
('Design Tool','Figma','Productivity Software',18000,'Yearly',(now() AT TIME ZONE 'Asia/Kolkata')::date - 420,(now() AT TIME ZONE 'Asia/Kolkata')::date - 55,5,2,'Expired',FALSE);
