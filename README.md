# SPORTX — AI Sports Talent Assessment

A polished Next.js prototype for software-only sports talent assessment. Athletes upload movement videos, receive deterministic AI-assisted metrics, sport recommendations and reports; coaches can review seeded athlete data.

## Demo accounts
- Athlete: `demo-athlete@sportx.demo`
- Coach: `demo-coach@sportx.demo`
- Admin: `demo-admin@sportx.demo`

No real credentials are required. The demo uses browser localStorage.

## Run
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

## Production build
```bash
npm run build
npm start
```

## Notes
- Sprint and Agility are implemented in the prototype.
- The default engine is deterministic and clearly labeled as a prototype.
- A Prisma/PostgreSQL schema is included for future persistence.
- The ComputerVisionAssessmentEngine contract is included as a replaceable production path.
