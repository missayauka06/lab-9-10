# СӨЖ №2 — SQLite REST API

## Жобаның мақсаты

Қауіпсіз REST API жасау: пайдаланушыларды тіркеу және аутентификациялау, Admin/User рөлдерімен қолжетімділікті басқару, иесіне тиесілі ресурстарды басқару және Open-Meteo ауа райы деректерін ұсыну. Дерекқор ретінде SQLite және `better-sqlite3` қолданылады.

## Қолданылған технологиялар

- Node.js 20.19 немесе одан жаңа нұсқа, Express 5
- SQLite және `better-sqlite3`
- bcrypt — парольді хэштеу
- jsonwebtoken — JWT аутентификация
- dotenv және cors
- Axios — Open-Meteo сұранысы
- swagger-jsdoc және swagger-ui-express
- Postman Collection 2.1

## Жоба құрылымы

```text
src/
├── config/       # SQLite, JWT, Admin seed және Swagger баптаулары
├── controllers/  # HTTP сұраныстарының өңдегіштері
├── middleware/   # JWT, RBAC және орталық қате өңдегіш
├── models/       # Параметрленген SQLite сұраныстары
├── routes/       # API маршруттары
├── services/     # Open-Meteo интеграциясы
└── app.js
server.js
database.sqlite   # Бірінші іске қосқанда автоматты жасалады, Git-ке кірмейді
postman/SOZH2_REST_API.postman_collection.json
render.yaml
```

## Орнату және іске қосу

Node.js орнатылғаннан кейін жобаның түбірінде орындаңыз:

```powershell
npm ci
Copy-Item .env.example .env
```

`.env` файлын ашып, мына мәндерді өз ортаңызға сай толтырыңыз:

```dotenv
PORT=3000
SQLITE_PATH=./database.sqlite
JWT_SECRET=<кемінде 32 таңбалы кездейсоқ құпия кілт>
ADMIN_EMAIL=<admin email>
ADMIN_PASSWORD=<кемінде 12 таңбалы admin құпиясөзі>
```

JWT құпия кілтін жергілікті түрде жасаңыз:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Кілт пен Admin құпиясөзін тек `.env` ішінде сақтаңыз. `.env` Git-ке қосылмайды. `SQLITE_PATH` салыстырмалы болса, іске қосылған жұмыс бумасына қатысты; Render-дегі тұрақты диск үшін абсолютті жол беріледі.

```powershell
npm run dev
npm start
```

Бірінші іске қосқанда SQLite файлы, `users` және `resources` кестелері автоматты жасалады. `users.email` бірегей; `resources.user_id` пайдаланушыға сыртқы кілтпен байланысады. `ADMIN_EMAIL`/`ADMIN_PASSWORD` берілсе, бастапқы Admin бір рет жасалады. Қолданыстағы `database.sqlite` файлы бар болса, кестелер қайта құрылмайды және жазбалар сақталады.

`database.sqlite` — жаңа дерекқор файлы. Бұрынғы MongoDB/Atlas деректері автоматты түрде импортталмайды; олар қажет болса, SQLite-ке жеке экспорт/импорт жасау керек.

## API endpoint-тері

| Әдіс | Endpoint | Авторизация | Сипаттамасы |
|---|---|---|---|
| POST | `/api/auth/register` | Жоқ | User тіркеу; рөлі автоматты түрде `user` |
| POST | `/api/auth/login` | Жоқ | Кіру және 1 сағаттық JWT алу |
| GET | `/api/auth/profile` | JWT | Ағымдағы профиль |
| GET | `/api/users` | Admin JWT | Барлық пайдаланушылар; пароль қайтарылмайды |
| GET | `/api/resources` | JWT | Admin — барлық ресурс, User — тек өз ресурстары |
| GET | `/api/resources/:id` | JWT | Ресурсты ID бойынша алу |
| POST | `/api/resources` | JWT | Ресурс қосу; owner токеннен алынады |
| PUT | `/api/resources/:id` | JWT | Ресурсты жаңарту; owner өзгертілмейді |
| DELETE | `/api/resources/:id` | JWT | Ресурсты жою |
| GET | `/api/weather?latitude=43.2389&longitude=76.9453` | Жоқ | Open-Meteo ағымдағы ауа райы |

Бұрынғы клиенттермен үйлесімділік үшін `/auth/register`, `/auth/login`, `/auth/profile` маршруттары да сақталған. Ресурс ID-і SQLite бүтін саны ретінде беріледі. SQLite кестесінде `title`/`user_id`, ал API жауабында бұрынғыдай `name`/`owner` пішімі қолданылады.

Қате жауаптары JSON болады. Негізгі кодтар: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`, `502`.

## JWT авторизациясы және рөлдер

Login жауабындағы `token` мәнін қорғалған сұраныстарда мына header арқылы жіберіңіз:

```http
Authorization: Bearer <JWT_TOKEN>
```

Токен мерзімі — 1 сағат. `JWT_SECRET` орта айнымалысынан алынады.

- **Admin:** пайдаланушылар тізімін көреді; барлық ресурстарды қарайды, өзгерте және жоя алады.
- **User:** өз профилін және тек өзіне тиесілі ресурстарды көреді, қосады, өзгертеді және жояды.
- Register арқылы Admin рөлін тағайындауға болмайды; бастапқы Admin сервердегі seed арқылы жасалады.
- Токен жоқ/жарамсыз болса `401`, рұқсат жоқ болса `403` қайтарылады.

## Open-Meteo интеграциясы

`GET /api/weather` `latitude` (`-90..90`) және `longitude` (`-180..180`) query параметрлерін қабылдайды. Қате координаттарда `400`, сыртқы сервис қолжетімсіз не жарамсыз жауап берсе `502` қайтарылады. API кілті талап етілмейді.

## Swagger / OpenAPI

- Swagger UI: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- OpenAPI JSON: [http://localhost:3000/api-docs.json](http://localhost:3000/api-docs.json)

Swagger UI ішіндегі **Authorize** батырмасына login-нен алынған JWT-ді енгізіп, қорғалған маршруттарды тексеріңіз. Нақты токенді репозиторийге немесе құжаттамаға сақтамаңыз.

## Postman арқылы тестілеу

1. `postman/SOZH2_REST_API.postman_collection.json` коллекциясын импорттаңыз.
2. `baseUrl` әдепкіде `http://localhost:3000`.
3. Collection variables ішіндегі `adminEmail` және `adminPassword` мәндерін `.env` ішіндегі Admin тіркелгісімен толтырыңыз; құпиясөзді коллекциямен экспорттамаңыз.
4. `userEmail` және `userPassword` айнымалыларын орнатып, **Register User** сұранысын орындаңыз.
5. **Login Admin** және **Login User** токендерді `token` және `userToken` айнымалыларына автоматты сақтайды.
6. Profile, Admin users list және CRUD сұраныстарын ретімен орындаңыз. Ресурс ID-і `resourceId` айнымалысына сақталады.
7. Токенсіз сұраныстан `401`, User токенімен Admin endpoint-інен `403` күтіңіз.
8. Соңында ауа райы сұранысын орындаңыз; оған JWT қажет емес.

Қосымша тесттерді `npm test` командасымен іске қосыңыз.

## GitHub-қа жариялау

`.gitignore` `.env`, `node_modules/`, SQLite дерекқорын және WAL/SHM файлдарын Git-ке қоспайды. `.env.example` ғана үлгі ретінде сақталады. GitHub-та бос repository жасағаннан кейін командаларды өзіңіз орындаңыз:

```powershell
git init
git check-ignore -v .env node_modules database.sqlite database.sqlite-wal database.sqlite-shm
git status --short
git add .
git diff --cached -- .env
git commit -m "Migrate SOZH2 REST API to SQLite"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPOSITORY>.git
git push -u origin main
```

Push жасамас бұрын staging тізімінде `.env` және SQLite файлдары жоқ екенін тексеріңіз. Жоба GitHub-қа автоматты түрде жарияланбайды.

## Render-ге жариялау

`render.yaml` Blueprint баптаулары:

- Build Command: `npm ci`
- Start Command: `npm start`
- Health Check: `/`
- Node.js: `package.json` ішіндегі `>=20.19.0`
- SQLite Persistent Disk: `/var/data`, дерекқор жолы `/var/data/database.sqlite`

Persistent Disk SQLite деректерін Deploy/Restart кезінде сақтайды. Render Persistent Disk ақылы Web Service жоспарын талап етуі мүмкін; `render.yaml` ішінде `starter` жоспары көрсетілген. Жарияламас бұрын Render бағасын және аккаунт жоспарын тексеріңіз.

1. Жобаны өзіңіз GitHub repository-ге push етіңіз.
2. Render-де **New + → Blueprint** арқылы repository-ді байланыстырыңыз.
3. Render Environment Variables бөлімінде `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` орнатыңыз; құпия мәндерді YAML/репозиторийге жазбаңыз.
4. `SQLITE_PATH` `/var/data/database.sqlite` ретінде конфигурацияланған; Render disk осы mount жолына жалғанады.
5. Deploy аяқталған соң Render URL-де `/`, `/api-docs` және `/api/weather?latitude=43.2389&longitude=76.9453` endpoint-терін тексеріңіз.

Бұл нұсқаулықта Render-ге нақты deployment жасалған жоқ.
