# Advanced Task Manager & Team Collaboration

Student ID: 73959 | Partner ID: 72997 | Stack: HTML, CSS, JavaScript, Supabase (PostgreSQL), GitHub Pages

## Live Application
* Task Manager: https://vistula-team-project-73959.github.io/First-vistula-task-manager-extended/
* Statistics Page: https://vistula-team-project-73959.github.io/First-vistula-task-manager-extended/statistics.html
* App Info JSON: https://vistula-team-project-73959.github.io/First-vistula-task-manager-extended/info.json

## Database Structure & Relationship
The PostgreSQL database in Supabase consists of two tables:
1. `categories`: id (BIGINT, Primary Key), name (TEXT, NOT NULL).
2. `tasks`: id (BIGINT, Primary Key), title (TEXT, NOT NULL), description (TEXT), completed (BOOLEAN, default false), category_id (BIGINT, Foreign Key referencing categories.id).

Relationship (One-to-Many / `1:N`): One category can contain multiple tasks, while each task belongs to a single category via the category_id foreign key.

## Example Supabase REST API Requests
* Get all categories: GET /rest/v1/categories?select=*
* Create a category: POST /rest/v1/categories with body {"name": "Health"}
* Get tasks with category names: GET /rest/v1/tasks?select=*,categories(name)
* Filter tasks by category: GET /rest/v1/tasks?category_id=eq.1
* Filter incomplete tasks: GET /rest/v1/tasks?completed=eq.false
* Update a task & category: PATCH /rest/v1/tasks?id=eq.1 with body {"completed": true, "category_id": 2}

## Team Collaboration (Merged Pull Requests)
* Incoming PR (statistics page implemented by `72997`): https://github.com/vistula-team-project-73959/First-vistula-task-manager-extended/pull/1
* Outgoing PR (statistics page implemented by `73959`): https://github.com/vistula-72997/vistula-task-manager-extended/pull/1
