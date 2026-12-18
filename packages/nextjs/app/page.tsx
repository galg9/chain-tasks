"use client";

import { type SyntheticEvent, useState } from "react";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type TaskFilter = "all" | "active" | "completed";

const Home = () => {
  const { address, isConnected } = useAccount();

  const [newTask, setNewTask] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("all");

  const {
    data: tasks,
    isLoading: isTasksLoading,
    refetch: refetchTasks,
  } = useScaffoldReadContract({
    contractName: "TodoList",
    functionName: "getTasks",
  });

  const { writeContractAsync: writeTodoList, isMining } = useScaffoldWriteContract({
    contractName: "TodoList",
  });

  const completedCount = tasks?.filter(task => task.completed).length ?? 0;

  const totalCount = tasks?.length ?? 0;
  const activeCount = totalCount - completedCount;

  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const filteredTasks =
    tasks?.filter(task => {
      if (filter === "active") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    }) ?? [];

  const handleAddTask = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const description = newTask.trim();

    if (!description) return;

    setError("");

    try {
      await writeTodoList({
        functionName: "addTask",
        args: [description],
      });

      setNewTask("");
      await refetchTasks();
    } catch (err) {
      console.error(err);
      setError("Не удалось добавить задачу. Попробуйте ещё раз.");
    }
  };

  const handleToggleTask = async (id: bigint, completed: boolean) => {
    setError("");

    try {
      await writeTodoList({
        functionName: "setCompleted",
        args: [id, !completed],
      });

      await refetchTasks();
    } catch (err) {
      console.error(err);
      setError("Не удалось изменить статус задачи.");
    }
  };

  const filterButtonClass = (selected: boolean) =>
    `rounded-xl px-4 py-2 text-sm font-medium transition ${
      selected
        ? "bg-violet-600 text-white shadow-lg shadow-violet-900/20"
        : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <main className="min-h-screen bg-[#0b1020] text-white">
      <div className="mx-auto max-w-5xl px-5 py-12 md:py-20">
        {/* Заголовок */}
        <header className="mb-12 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            Powered by Ethereum
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight md:text-6xl">
            Chain<span className="text-violet-400">Tasks</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base text-slate-400 md:text-lg">
            Твои задачи. Твой блокчейн. Твой контроль.
            <br />
            Управляй делами с помощью Ethereum.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
            <span className={`h-2 w-2 rounded-full ${isConnected ? "bg-green-400" : "bg-red-400"}`} />
            {isConnected ? `Кошелёк: ${address?.slice(0, 6)}...${address?.slice(-4)}` : "Кошелёк не подключён"}
          </div>
        </header>

        {/* Статистика */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#151d33] p-6">
            <p className="text-sm text-slate-400">Всего задач</p>
            <p className="mt-2 text-4xl font-bold">{totalCount}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151d33] p-6">
            <p className="text-sm text-slate-400">Выполнено</p>
            <p className="mt-2 text-4xl font-bold text-green-400">{completedCount}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151d33] p-6">
            <p className="text-sm text-slate-400">Осталось</p>
            <p className="mt-2 text-4xl font-bold text-violet-400">{activeCount}</p>
          </div>
        </section>

        {/* Прогресс */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-[#151d33] p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Общий прогресс</h2>
              <p className="mt-1 text-sm text-slate-400">Выполнено задач</p>
            </div>

            <span className="text-2xl font-bold text-violet-400">{progress}%</span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#0b1020]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-green-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {completedCount} из {totalCount} задач выполнено
          </p>
        </section>

        {/* Добавление задачи */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-[#151d33] p-6 md:p-8">
          <h2 className="mb-2 text-xl font-bold">Создать новую задачу</h2>

          <p className="mb-5 text-sm text-slate-400">Задача будет сохранена в блокчейне Ethereum.</p>

          <form onSubmit={handleAddTask} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={newTask}
              onChange={event => setNewTask(event.target.value)}
              placeholder="Например, подготовить лабораторную работу..."
              maxLength={200}
              disabled={!isConnected || isMining}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0b1020] px-5 py-4 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!isConnected || isMining || !newTask.trim()}
              className="rounded-xl bg-violet-600 px-7 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isMining ? "Обработка..." : "+ Добавить"}
            </button>
          </form>

          {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

          {!isConnected && (
            <p className="mt-4 text-sm text-amber-400">Подключи кошелёк, чтобы добавлять и изменять задачи.</p>
          )}
        </section>

        {/* Список задач */}
        <section className="rounded-2xl border border-white/10 bg-[#151d33] p-6 md:p-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold">Мои задачи</h2>
              <p className="mt-1 text-sm text-slate-400">Данные из смарт-контракта TodoList</p>
            </div>

            <span className="w-fit rounded-lg bg-violet-500/10 px-3 py-2 text-sm text-violet-300">
              {totalCount} шт.
            </span>
          </div>

          {/* Фильтры */}
          <div className="mb-6 flex flex-wrap gap-2">
            <button type="button" onClick={() => setFilter("all")} className={filterButtonClass(filter === "all")}>
              Все ({totalCount})
            </button>

            <button
              type="button"
              onClick={() => setFilter("active")}
              className={filterButtonClass(filter === "active")}
            >
              Активные ({activeCount})
            </button>

            <button
              type="button"
              onClick={() => setFilter("completed")}
              className={filterButtonClass(filter === "completed")}
            >
              Выполненные ({completedCount})
            </button>
          </div>

          {isTasksLoading ? (
            <div className="py-12 text-center text-slate-400">Загрузка задач из блокчейна...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
              <div className="mb-3 text-4xl">{totalCount === 0 ? "📝" : "🔎"}</div>

              <p className="font-medium text-slate-300">
                {totalCount === 0 ? "Пока нет задач" : "В этой категории пока нет задач"}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {totalCount === 0 ? "Добавь первую задачу, чтобы начать!" : "Попробуй выбрать другой фильтр."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map(task => (
                <div
                  key={task.id.toString()}
                  className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                    task.completed ? "border-green-500/20 bg-green-500/5" : "border-white/10 bg-[#0b1020]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id, task.completed)}
                    disabled={!isConnected || isMining}
                    aria-label={task.completed ? "Вернуть задачу в работу" : "Отметить задачу выполненной"}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition ${
                      task.completed
                        ? "border-green-400 bg-green-500 text-white"
                        : "border-slate-500 hover:border-violet-400"
                    }`}
                  >
                    {task.completed && "✓"}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`break-words font-medium ${
                        task.completed ? "text-slate-500 line-through" : "text-white"
                      }`}
                    >
                      {task.description}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">Задача #{task.id.toString()}</p>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-3 py-1 text-xs ${
                      task.completed ? "bg-green-500/10 text-green-400" : "bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {task.completed ? "Выполнена" : "В процессе"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Подвал */}
        <footer className="mt-10 text-center text-sm text-slate-600">
          <p>ChainTasks © 2026</p>
          <p className="mt-2">Decentralized Task Manager · Ethereum · Solidity</p>
        </footer>
      </div>
    </main>
  );
};

export default Home;
