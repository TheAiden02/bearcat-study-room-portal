// Hard-coded demo logins (rooms and reservations come from the API)

export const ADMIN_CREDENTIALS = { username: 'Bearcat', password: 'Admin' };
export const STUDENT_PASSWORD = '123';

const buildUsername = (firstName) =>
  (firstName.toLowerCase()+"Admin");

const studentNames = [
  ['Elijah', 'Cassidy'],
  ['Fern', 'Hubbard'],
  ['Caitlin', 'Reardon'],
  ['Macy', 'Debord'],
  ['Shrutika', 'Ubnare'],
];

// UCEmail is the primary key (replaces StudentID)
export const students = studentNames.map(([FirstName, LastName]) => {
  const Username = buildUsername(FirstName);
  return { UCEmail: `${Username}@mail.uc.edu`, FirstName, LastName, Username };
});
