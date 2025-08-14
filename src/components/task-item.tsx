"use client";

import { Check, Circle, MoreVertical, Trash2, Bot } from "lucide-react";

import type { Task } from "@/types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"


interface TaskItemProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const handleToggleCompleted = () => {
    onUpdate(task.id, { completed: !task.completed });
  };

  return (
    <Collapsible>
      <div className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-secondary/50">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={handleToggleCompleted}
          className="mt-1"
          aria-label={`Mark task as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <CollapsibleTrigger asChild>
          <div className="flex-1 cursor-pointer">
            <p className={`flex-1 text-sm ${task.completed ? "text-muted-foreground line-through" : ""}`}>
              {task.text}
            </p>
            {task.enrichedText && task.enrichedText !== task.text && (
              <p className="text-xs text-muted-foreground mt-1 italic">
                {task.enrichedText}
              </p>
            )}
            <div className="text-xs text-muted-foreground mt-2">
              {task.timestamp?.toDate().toLocaleString()}
            </div>
          </div>
        </CollapsibleTrigger>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">More options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onDelete(task.id)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {(task.actionItems && task.actionItems.length > 0) || (task.missingDetails && task.missingDetails.length > 0) ? (
        <CollapsibleContent>
            <div className="border-l-2 border-primary/50 ml-5 my-2 pl-4 py-2 space-y-3 bg-secondary/30 rounded-r-md">
                <div className="flex items-center gap-2">
                    <Bot className="h-5 w-5 text-primary"/>
                    <h4 className="text-sm font-semibold">AI Analysis</h4>
                </div>

                {task.actionItems && task.actionItems.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Action Items:</p>
                    <ul className="list-none space-y-1">
                    {task.actionItems.map((item, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                            <Check className="h-4 w-4 text-green-500" />
                            <span>{item}</span>
                        </li>
                    ))}
                    </ul>
                </div>
                )}
                
                {task.missingDetails && task.missingDetails.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Missing Details:</p>
                    <ul className="list-none space-y-1">
                    {task.missingDetails.map((item, index) => (
                         <li key={index} className="flex items-center gap-2 text-sm">
                            <Circle className="h-3 w-3 text-amber-500" />
                            <span>{item}</span>
                        </li>
                    ))}
                    </ul>
                </div>
                )}
            </div>
        </CollapsibleContent>
      ) : null}
    </Collapsible>
  );
}
