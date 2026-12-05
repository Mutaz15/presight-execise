import { database, initializeDatabase } from './database.js';

const firstNames = ['Amara', 'Daniel', 'Elena', 'Farah', 'Gabriel', 'Hana', 'Ibrahim', 'Jia', 'Liam', 'Maya', 'Noah', 'Priya', 'Ravi', 'Sofia', 'Tariq', 'Zoe'];
const lastNames = ['Anders', 'Bennett', 'Chen', 'Davis', 'Elias', 'Foster', 'Garcia', 'Hassan', 'Ito', 'Khan', 'Miller', 'Nouri', 'Okafor', 'Patel', 'Rossi', 'Williams'];
const nationalities = ['Emirati', 'American', 'British', 'Canadian', 'Egyptian', 'French', 'German', 'Indian', 'Japanese', 'Kenyan', 'Lebanese', 'Nigerian', 'Pakistani', 'Spanish', 'Australian', 'Brazilian'];
const hobbyNames = ['Architecture', 'Baking', 'Cycling', 'Film', 'Gardening', 'Hiking', 'Illustration', 'Jazz', 'Knitting', 'Languages', 'Photography', 'Reading', 'Running', 'Sailing', 'Science', 'Sculpture', 'Swimming', 'Travel', 'Volunteering', 'Yoga'];

function syntheticDateOfBirth(id: number, age: number, today: Date): string {
  const month = (id * 7) % 12 + 1;
  const day = (id * 11) % 28 + 1;
  const birthdayHasPassed = month < today.getUTCMonth() + 1
    || (month === today.getUTCMonth() + 1 && day <= today.getUTCDate());
  const year = today.getUTCFullYear() - age - (birthdayHasPassed ? 0 : 1);
  return `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

export function seedDatabase() {
  initializeDatabase();
  const seed = database.transaction(() => {
    database.exec('DELETE FROM user_hobbies; DELETE FROM users; DELETE FROM hobbies;');
    const insertHobby = database.prepare('INSERT INTO hobbies (name) VALUES (?)');
    hobbyNames.forEach((hobby) => insertHobby.run(hobby));
    const hobbyIds = new Map((database.prepare('SELECT id, name FROM hobbies').all() as { id: number; name: string }[]).map((row) => [row.name, row.id]));
    const insertUser = database.prepare('INSERT INTO users (id, avatar, first_name, last_name, date_of_birth, nationality) VALUES (?, ?, ?, ?, ?, ?)');
    const insertUserHobby = database.prepare('INSERT INTO user_hobbies (user_id, hobby_id) VALUES (?, ?)');
    const today = new Date();
    for (let id = 1; id <= 1000; id += 1) {
      const firstName = firstNames[(id * 7) % firstNames.length];
      const lastName = lastNames[(id * 11) % lastNames.length];
      const nationality = nationalities[(id * 13) % nationalities.length];
      const hobbyCount = id % 11;
      insertUser.run(id, `https://i.pravatar.cc/160?img=${(id % 70) + 1}`, firstName, lastName, syntheticDateOfBirth(id, 18 + ((id * 17) % 63), today), nationality);
      for (let hobbyIndex = 0; hobbyIndex < hobbyCount; hobbyIndex += 1) {
        const hobby = hobbyNames[(id + hobbyIndex * 3) % hobbyNames.length];
        insertUserHobby.run(id, hobbyIds.get(hobby));
      }
    }
  });
  seed();
}

if (process.argv[1]?.endsWith('seed.js') || process.argv[1]?.endsWith('seed.ts')) {
  seedDatabase();
  console.log('Seeded 1,000 users.');
  database.close();
}