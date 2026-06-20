import { revalidatePath } from 'next/cache';
import { prisma } from '../lib/prisma';

async function addTask(formData: FormData) {
  'use server';

  const title = formData.get('title')?.toString().trim();

  if (!title) {
    return;
  }

  await prisma.task.create({
    data: {
      title,
    },
  });

  revalidatePath('/');
}

async function toggleTask(formData: FormData) {
  'use server';

  const id = Number(formData.get('id'));
  const done = formData.get('done') === 'true';

  if (!id) {
    return;
  }

  await prisma.task.update({
    where: {
      id,
    },
    data: {
      done: !done,
    },
  });

  revalidatePath('/');
}

async function deleteTask(formData: FormData) {
  'use server';

  const id = Number(formData.get('id'));

  if (!id) {
    return;
  }

  await prisma.task.delete({
    where: {
      id,
    },
  });

  revalidatePath('/');
}

export default async function Home() {
  const tasks = await prisma.task.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-xl rounded bg-white p-6 shadow">
        <h1 className="mb-2 text-3xl font-bold">Task Database App</h1>

        <p className="mb-6 text-gray-600">
          This Next.js app reads and modifies task data from a SQLite database.
        </p>

        <form action={addTask} className="mb-6 flex gap-2">
          <input
            name="title"
            placeholder="Enter a task"
            className="flex-1 rounded border px-3 py-2"
          />

          <button className="rounded bg-black px-4 py-2 text-white">
            Add
          </button>
        </form>

        <div className="space-y-3">
          {tasks.length === 0 ? (
            <p className="text-gray-600">No tasks yet. Add one above.</p>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between rounded border p-3"
              >
                <span className={task.done ? 'text-gray-500 line-through' : ''}>
                  {task.title}
                </span>

                <div className="flex gap-2">
                  <form action={toggleTask}>
                    <input type="hidden" name="id" value={task.id} />
                    <input type="hidden" name="done" value={String(task.done)} />

                    <button className="rounded border px-3 py-1">
                      {task.done ? 'Undo' : 'Done'}
                    </button>
                  </form>

                  <form action={deleteTask}>
                    <input type="hidden" name="id" value={task.id} />

                    <button className="rounded border px-3 py-1">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}