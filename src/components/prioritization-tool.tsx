"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2 } from "lucide-react";
import type { Task } from "@/lib/types";
import {
  prioritizeTasksWithContext,
  type PrioritizeTasksWithContextOutput,
} from "@/ai/flows/prioritize-tasks-with-context";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

type PrioritizationToolProps = {
  tasks: Task[];
};

export function PrioritizationTool({ tasks }: PrioritizationToolProps) {
  const [open, setOpen] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState("morning");
  const [currentWorkload, setCurrentWorkload] = useState("moderate");
  const [externalCommitments, setExternalCommitments] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] =
    useState<PrioritizeTasksWithContextOutput | null>(null);
  const { toast } = useToast();

  const handlePrioritize = async () => {
    if (tasks.length === 0) {
      toast({
        title: "No tasks to prioritize",
        description: "Please add some tasks before using the AI prioritizer.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const response = await prioritizeTasksWithContext({
        tasks: tasks.map(({ title, description }) => ({ title, description })),
        timeOfDay,
        currentWorkload,
        externalCommitments,
      });
      setResult(response);
    } catch (error) {
      console.error("Error prioritizing tasks:", error);
      toast({
        title: "Prioritization Failed",
        description: "An error occurred while communicating with the AI.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "default";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent">
          <Sparkles className="mr-2 h-4 w-4" />
          Prioritize with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Contextual Prioritization</DialogTitle>
          <DialogDescription>
            Let our AI help you prioritize your tasks based on your current
            context.
          </DialogDescription>
        </DialogHeader>

        {!result && !isLoading && (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="timeOfDay" className="text-right">
                Time of Day
              </Label>
              <Select
                value={timeOfDay}
                onValueChange={setTimeOfDay}
              >
                <SelectTrigger id="timeOfDay" className="col-span-3">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="evening">Evening</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="currentWorkload" className="text-right">
                Workload
              </Label>
              <Select
                value={currentWorkload}
                onValueChange={setCurrentWorkload}
              >
                <SelectTrigger id="currentWorkload" className="col-span-3">
                  <SelectValue placeholder="Select workload" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="heavy">Heavy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="externalCommitments" className="text-right pt-2">
                Commitments
              </Label>
              <Textarea
                id="externalCommitments"
                value={externalCommitments}
                onChange={(e) => setExternalCommitments(e.target.value)}
                placeholder="E.g., Client deadline at 4 PM"
                className="col-span-3"
              />
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="h-12 w-12 animate-spin text-accent" />
            <p className="mt-4 text-muted-foreground">AI is thinking...</p>
          </div>
        )}

        {result && (
          <div className="py-4">
            <h3 className="mb-4 text-lg font-semibold font-headline">
              AI-Powered Suggestions
            </h3>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {result.prioritizedTasks.map((task, index) => (
                  <div key={index} className="rounded-lg border p-4 bg-background">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{task.title}</h4>
                      <Badge variant={getPriorityVariant(task.priority)}>
                        {task.priority}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Reasoning:
                      </span>{" "}
                      {task.reason}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        <DialogFooter>
          {result ? (
             <Button
             onClick={() => {
               setResult(null);
               setIsLoading(false);
             }}
           >
             Prioritize Again
           </Button>
          ) : (
            <Button
              onClick={handlePrioritize}
              disabled={isLoading}
              variant="accent"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Get Suggestions"
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
