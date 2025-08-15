"use client";

import { useEffect, useState, useCallback } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  limit,
  startAfter,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
  documentId,
} from "firebase/firestore";
import { AlertTriangle, Loader2 } from "lucide-react";

import type { Task } from "@/types";
import { useAuth } from "./auth-provider";
import { db } from "@/lib/firebase";
import { TaskItem } from "./task-item";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const TASKS_PER_PAGE = 10;

export function TaskList() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const handleTaskUpdate = async (id: string, updates: Partial<Task>) => {
    try {
      const taskRef = doc(db, "tasks", id);
      await updateDoc(taskRef, updates);
    } catch (error) {
      console.error("Error updating task:", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update the task.",
      });
    }
  };

  const handleTaskDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "tasks", id));
      toast({
        title: "Task Deleted",
        description: "The task has been successfully removed.",
      });
    } catch (error) {
      console.error("Error deleting task:", error);
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: "Could not delete the task.",
      });
    }
  };

  const loadMoreTasks = useCallback(async () => {
    if (!user || !hasMore || loadingMore) return;

    setLoadingMore(true);
    try {
      const q = query(
        collection(db, "tasks"),
        where("userId", "==", user.uid),
        orderBy(documentId(), "desc"),
        startAfter(lastVisible),
        limit(TASKS_PER_PAGE)
      );

      const documentSnapshots = await getDocs(q);
      const newTasks = documentSnapshots.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Task)
      );

      setTasks((prevTasks) => [...prevTasks, ...newTasks]);
      setLastVisible(documentSnapshots.docs[documentSnapshots.docs.length - 1]);
      setHasMore(newTasks.length === TASKS_PER_PAGE);
    } catch (error) {
      console.error("Error loading more tasks:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not load more tasks." });
    } finally {
      setLoadingMore(false);
    }
  }, [user, hasMore, loadingMore, lastVisible, toast]);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    };

    setLoading(true);
    const q = query(
      collection(db, "tasks"),
      where("userId", "==", user.uid),
      orderBy(documentId(), "desc"),
      limit(TASKS_PER_PAGE)
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const tasksData = querySnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Task)
        );
        setTasks(tasksData);
        setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
        setHasMore(tasksData.length === TASKS_PER_PAGE);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching tasks:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not fetch tasks." });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, toast]);
  
  const exportTasks = useCallback((format: 'csv' | 'ics' | 'txt') => {
    let data = '';
    let mimeType = 'text/plain';
    let filename = `contextmind-tasks.${format}`;

    if (format === 'csv') {
        const header = 'Subject,Start Date,Start Time,Completed,Context,Enriched Text\n';
        data = tasks.reduce((acc, task) => {
            const date = task.timestamp.toDate();
            const subject = `"${task.text.replace(/"/g, '""')}"`;
            const startDate = date.toLocaleDateString('en-CA');
            const startTime = date.toLocaleTimeString('en-US', { hour12: false });
            const enriched = `"${(task.enrichedText || '').replace(/"/g, '""')}"`;
            return `${acc}${subject},${startDate},${startTime},${task.completed},${task.context},${enriched}\n`;
        }, header);
        mimeType = 'text/csv';
    } else if (format === 'txt') {
        data = tasks.map(task => `[${task.completed ? 'x' : ' '}] ${task.text}`).join('\n');
        mimeType = 'text/plain';
    } else if (format === 'ics') {
        const calHeader = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ContextMind//EN\n`;
        const calFooter = 'END:VCALENDAR';
        const events = tasks.map(task => {
            const date = task.timestamp.toDate();
            const dtstamp = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
            return `BEGIN:VEVENT\nUID:${task.id}@contextmind.app\nDTSTAMP:${dtstamp}\nDTSTART:${dtstamp}\nSUMMARY:${task.text}\nDESCRIPTION:${task.enrichedText || ''}\nEND:VEVENT`;
        }).join('\n');
        data = `${calHeader}${events}\n${calFooter}`;
        mimeType = 'text/calendar';
    }

    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({ title: "Export Successful", description: `Your tasks have been exported as a ${format.toUpperCase()} file.`});
  }, [tasks, toast]);
  
  useEffect(() => {
      window.taskExportEmitter = exportTasks;
      return () => {
          delete window.taskExportEmitter;
      }
  }, [exportTasks]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
           <div className="flex items-center justify-center p-8">
             <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
           </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">My Tasks</CardTitle>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdate={handleTaskUpdate}
                onDelete={handleTaskDelete}
              />
            ))}
            {hasMore && (
              <div className="pt-4 flex justify-center">
                <Button
                  onClick={loadMoreTasks}
                  disabled={loadingMore}
                  variant="outline"
                >
                  {loadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Load More
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Alert variant="default" className="bg-background">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No tasks yet!</AlertTitle>
            <AlertDescription>
              Add a task above to get started. Your tasks will appear here.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
