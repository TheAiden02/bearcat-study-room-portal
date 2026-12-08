DROP TABLE IF EXISTS Student;

CREATE TABLE Student (
    UCEmail VARCHAR(100) PRIMARY KEY,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL
);

-- Starter students (same as the front end's DummyData, so the demo login works)
INSERT INTO Student (UCEmail, FirstName, LastName) VALUES
    ('elijahAdmin@mail.uc.edu', 'Elijah', 'Cassidy'),
    ('fernAdmin@mail.uc.edu', 'Fern', 'Hubbard'),
    ('caitlinAdmin@mail.uc.edu', 'Caitlin', 'Reardon'),
    ('macyAdmin@mail.uc.edu', 'Macy', 'Debord'),
    ('shrutikaAdmin@mail.uc.edu', 'Shrutika', 'Ubnare');
