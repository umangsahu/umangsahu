# Hi, I'm Umang Sahu

I'm a full-stack software developer based in Bengaluru. At Great Learning, I build tools that help teams launch programs and update their websites. My current focus is backend development with Java and Spring Boot.

[LinkedIn](https://linkedin.com/in/umangsahu) · [Résumé source](app/resume/page.js)

## Work experience

| Dates | Role | Highlight |
| --- | --- | --- |
| Aug 2025–Present | **Associate SDE**, Great Learning | Cut program launch time from 3 days to ~4 hours |
| Jul 2024–Jul 2025 | **Software Developer**, MountBlue at Great Learning | Connect Now contributed to ~30% more enrollments |
| Jun 2023–Mar 2024 | **Frontend Developer**, Time Wheel Online | Built web interfaces |

## Projects

- **[Portfolio website](app/page.js)** — Next.js portfolio with an interactive catalog API demo.
- **[Learning Notes](app/knowledge/page.js)** — Guides on AI, Java, Spring Boot, and system design.
- **[Product Service](https://github.com/umangsahu/product-service)** — Spring Boot REST API for products and categories, backed by MySQL and Spring Data JPA.

## Skills

| Area | Skills |
| --- | --- |
| Languages | Java, JavaScript, TypeScript, Python, Ruby, C++, SQL |
| Backend | Spring, Spring Boot, Node.js, Express.js, FastAPI, REST APIs |
| Frontend | React, Next.js, Redux Toolkit, HTML, CSS |
| Databases | MySQL, PostgreSQL, MongoDB |
| Cloud and tooling | AWS (EC2, S3), Docker, Git, GitHub Actions |
| Engineering | System design, microservices, design patterns, unit testing, TDD, CI/CD, performance optimization |
## Run locally

Install dependencies with `npm ci` and start the development server with `npm run dev`. The portfolio is at `http://localhost:3000/` and Learning Notes is at `http://localhost:3000/knowledge`.

Run `npm run build` to generate the production site and `npm start` to preview it. Netlify builds from the repository root and publishes the static `out` directory. To reproduce that export locally, run `PORTFOLIO_STATIC_EXPORT=true npm run build`.

Add a topic to `app/knowledge/topics.js`, write its MDX article in `content/knowledge/`, and register the article in the topic route. The catalog supplies the navigation, static routes, metadata, related links, and sitemap.
