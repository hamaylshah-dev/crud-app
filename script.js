(function() {
      
      let tasks = [];               

      
      const todoContainer = document.getElementById('todoListContainer');
      const taskInput = document.getElementById('taskInput');
      const addBtn = document.getElementById('addBtn');
      const taskCounter = document.getElementById('taskCounter');
      const darkToggle = document.getElementById('darkModeToggle');
      const colorPicker = document.getElementById('accentColor');

      
      function setAccentColor(color) {
        // update css variable --accent and --accent-soft (soft version with opacity)
        document.documentElement.style.setProperty('--accent', color);
        // generate a softer variant (20% opacity for glow / background)
        // simple: add hex + '33' for 20% — but better to use rgba via style.
        // we'll set a separate property for the soft background
        const r = parseInt(color.slice(1,3), 16);
        const g = parseInt(color.slice(3,5), 16);
        const b = parseInt(color.slice(5,7), 16);
        const softRgba = `rgba(${r}, ${g}, ${b}, 0.2)`;
        document.documentElement.style.setProperty('--accent-soft', softRgba);
        // also update button gradient? h1 gradient uses accent and 2563eb, we keep as is, fine.
      }

      // default accent set (matches dark default #60a5fa)
      setAccentColor('#60a5fa');

      // listen to color picker
      colorPicker.addEventListener('input', (e) => {
        setAccentColor(e.target.value);
      });

      // ----- dark/light toggle -----
      darkToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        // adjust color picker value to keep visibility: we don't change it, just keep.
        // but we may set default accent if you want: optional
        if (!document.body.classList.contains('dark')) {
          // light mode: use a slightly different default accent? but keep user choice
          // we keep same accent, just background changes
        } else {
          // dark mode stays
        }
      });

      // ----- helper: save to localStorage -----
      function saveTasks() {
        localStorage.setItem('crudTodoTasks', JSON.stringify(tasks));
      }

      // ----- load from localStorage -----
      function loadTasks() {
        const stored = localStorage.getItem('crudTodoTasks');
        if (stored) {
          try {
            tasks = JSON.parse(stored);
          } catch (e) {
            tasks = [];
          }
        } else {
          // seed some example tasks (so it's not empty)
          tasks = [
            { id: Date.now() - 1000, text: 'try dark mode 🌙', completed: false },
            { id: Date.now() - 500, text: 'pick an accent 🎨', completed: true },
            { id: Date.now(), text: 'finish the CRUD loop', completed: false }
          ];
        }
        render();
      }

      // ----- render todo list from tasks array -----
      function render() {
        if (!todoContainer) return;

        if (tasks.length === 0) {
          todoContainer.innerHTML = `<li class="empty-message" style="list-style: none; background: transparent; box-shadow: none; justify-content: center;">✨ your to-do list is quiet ... add something</li>`;
          taskCounter.innerText = '0';
          return;
        }

        let html = '';
        tasks.forEach(task => {
          const completedClass = task.completed ? 'completed-task' : '';
          const checkedAttr = task.completed ? 'checked' : '';

          html += `
            <li class="${completedClass}" data-id="${task.id}">
              <input type="checkbox" class="task-check" ${checkedAttr} data-id="${task.id}" aria-label="complete">
              <span class="task-text">${escapeHtml(task.text)}</span>
              <div class="task-actions">
                <button class="edit-btn" data-id="${task.id}" title="edit task">✎</button>
                <button class="delete-btn" data-id="${task.id}" title="delete task">🗑️</button>
              </div>
            </li>
          `;
        });

        todoContainer.innerHTML = html;
        taskCounter.innerText = tasks.length;

        // attach event listeners after rendering
        attachTaskEvents();
      }

      // simple escape to prevent XSS
      function escapeHtml(unsafe) {
        return unsafe.replace(/[&<>"]/g, function(m) {
          if (m === '&') return '&amp;'; if (m === '<') return '&lt;'; if (m === '>') return '&gt;'; if (m === '"') return '&quot;';
          return m;
        });
      }

      // ----- attach events to dynamic elements (checkboxes, edit, delete) -----
      function attachTaskEvents() {
        // checkboxes (toggle completion)
        document.querySelectorAll('.task-check').forEach(cb => {
          cb.addEventListener('change', (e) => {
            const id = Number(e.target.dataset.id);
            const task = tasks.find(t => t.id === id);
            if (task) {
              task.completed = e.target.checked;
              saveTasks();
              render(); // re-render to reorder? optionally, we just update class
            }
          });
        });

        // edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = Number(btn.dataset.id);
            const task = tasks.find(t => t.id === id);
            if (!task) return;

            const newText = prompt('edit task', task.text);
            if (newText !== null && newText.trim() !== '') {
              task.text = newText.trim();
              saveTasks();
              render();
            } else if (newText !== null && newText.trim() === '') {
              alert('task cannot be empty');
            }
          });
        });

        // delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = Number(btn.dataset.id);
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            render();
          });
        });
      }

      // ----- create new task -----
      function createTask() {
        const text = taskInput.value.trim();
        if (text === '') {
          alert('please enter a task');
          return;
        }

        const newTask = {
          id: Date.now(),
          text: text,
          completed: false
        };
        tasks.push(newTask);
        saveTasks();
        render();
        taskInput.value = '';
        taskInput.focus();
      }

      addBtn.addEventListener('click', createTask);
      taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          createTask();
        }
      });

      // initial load
      loadTasks();

      // optional: when dark mode toggled we might re-render, but not needed
    })();