import { useState, useRef, useEffect, type FormEvent } from 'react';

type Filter = 'all' | 'active' | 'completed';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

const STORAGE_KEY = 'greek-todo-app-items-v1';

export default function App() {
	
  const [todos, setTodos] = useState<Todo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Todo[]) : [];
    } catch {
      return [];
    }
  });
  
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const inputRef = useRef<HTMLInputElement | null>(null);
  
  const tabs = [
    { key: 'all', label: 'Όλες' },
    { key: 'active', label: 'Ενεργές' },
    { key: 'completed', label: 'Ολοκληρωμένες' },
  ];
            
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Αγνοούμε σφάλματα αποθήκευσης (π.χ. private mode)
    }
  }, [todos]);

  const handleAddTodo = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }

    const newTodo: Todo = {
      id: Date.now(),
      text: trimmed,
      completed: false,
    };

    setTodos((prev) => [newTodo, ...prev]);
    setInput('');
    inputRef.current?.focus();
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
    inputRef.current?.focus();
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') {
		return !todo.completed;
	}
	
    if (filter === 'completed') {
		return todo.completed;
	}
	
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-indigo-600 px-6 py-6 text-white flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Οι Εργασίες μου</h1>
            <p className="text-indigo-100 text-sm mt-1">
              {activeCount === 0
                ? 'Καμία εκκρεμότητα!'
                : `${activeCount} ${activeCount === 1 ? 'ενεργή εργασία' : 'ενεργές εργασίες'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="bg-white/15 hover:bg-white/25 active:scale-95 transition px-3.5 py-2 rounded-xl text-sm font-medium cursor-pointer"
          >
            + Νέα εργασία
          </button>
        </div>

        <form onSubmit={handleAddTodo} className="p-5 border-b border-slate-100 flex gap-2.5">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Τι πρέπει να γίνει;"
            autoFocus
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition text-white font-medium px-5 py-2.5 rounded-xl text-sm cursor-pointer"
          >
            Προσθήκη
          </button>
        </form>

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  filter === tab.key
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={clearCompleted}
              className="text-rose-600 hover:text-rose-700 hover:underline text-xs font-medium cursor-pointer"
            >
              Καθαρισμός ολοκληρωμένων ({completedCount})
            </button>
          )}
        </div>

        <ul className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
          {filteredTodos.length === 0 ? (
            <li className="py-12 px-6 text-center text-slate-400 text-sm">
              {todos.length === 0
                ? 'Δεν υπάρχουν εργασίες ακόμα. Γράψε την πρώτη σου παραπάνω.'
                : 'Δεν υπάρχουν εργασίες σε αυτό το φίλτρο.'}
            </li>
          ) : (
            filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/80 transition group"
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
                />
                <span
                  onClick={() => toggleTodo(todo.id)}
                  className={`flex-1 text-sm cursor-pointer select-none break-words ${
                    todo.completed ? 'line-through text-slate-400' : 'text-slate-800'
                  }`}
                >
                  {todo.text}
                </span>
                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label="Διαγραφή εργασίας"
                  className="text-slate-400 hover:text-rose-600 text-xs font-medium px-2 py-1 rounded-md hover:bg-rose-50 transition cursor-pointer"
                >
                  Διαγραφή
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}