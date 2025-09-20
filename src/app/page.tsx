"use client";

import { useState, useEffect } from "react";
import type { Task } from "@/lib/types";
import { AddTaskForm } from "@/components/add-task-form";
import { TaskCard } from "@/components/task-card";
import { PrioritizationTool } from "@/components/prioritization-tool";
import { Separator } from "@/components/ui/separator";

const initialTasks: Task[] = [
  {
    id: "1",
    title: "Draft project proposal",
    description: "Outline the new project scope, objectives, and deliverables. Need to send it for review by EOD Friday.",
    createdAt: new Date('2024-07-28T10:00:00Z').getTime(),
  },
  {
    id: "2",
    title: "Book dental appointment",
    description: "Routine check-up and cleaning.",
    createdAt: new Date('2024-07-27T14:30:00Z').getTime(),
  },
  {
    id: "3",
    title: "Prepare for team meeting",
    description: "Review last week's minutes and prepare talking points for the upcoming sprint planning.",
    createdAt: new Date('2024-07-29T09:00:00Z').getTime(),
  },
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Load tasks from local storage or use initial tasks
    const storedTasks = localStorage.getItem("myPlannerTasks");
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    } else {
      setTasks(initialTasks);
    }
    setIsClient(true);
  }, []);

  useEffect(() => {
    // Save tasks to local storage whenever they change
    if (isClient) {
      localStorage.setItem("myPlannerTasks", JSON.stringify(tasks));
    }
  }, [tasks, isClient]);

  const handleAddTask = (title: string, description: string) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description,
      createdAt: Date.now(),
    };
    setTasks((prevTasks) => [...prevTasks, newTask]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };
  
  const sortedTasks = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground font-headline tracking-tight">
              MyPlanner
            </h1>
            <PrioritizationTool tasks={tasks} />
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <AddTaskForm onAddTask={handleAddTask} />
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h2 className="text-xl font-semibold font-headline">Your Tasks</h2>
              <Separator className="my-2" />
            </div>
            
            {sortedTasks.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sortedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-80">
                  <h3 className="mt-4 text-lg font-semibold">No tasks yet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add a new task to get started.
                  </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
