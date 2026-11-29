# Course Progress Tracker

A local course delivery tracker for instructors. Use it to review the weekly plan, record completions, reschedule topics, and compare planned coverage with actual progress. The React frontend uses a Python API backed by SQLite.

## Run locally

1. Use Python 3, Node.js 22.12 or later, and pnpm.
2. On a fresh clone, install Jupyter and pandas, open `course_tracker_database.ipynb` from the repository root, and run all cells. The notebook creates `course_tracker.db` from the bundled syllabus CSV.
3. From the repository root, start the API.

   ```sh
   python3 backend/api.py
   ```

4. In a second terminal, install the frontend dependencies and start Vite.

   ```sh
   pnpm --dir "Course Progress Tracker" install --frozen-lockfile
   pnpm --dir "Course Progress Tracker" dev
   ```

5. Open [the tracker](http://127.0.0.1:8443). Vite proxies API requests to Python on port 8000.

Course edits and progress are stored in the local SQLite database, which Git ignores.
