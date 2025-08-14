"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, Loader2 } from "lucide-react";
import { collection, addDoc, serverTimestamp, doc, setDoc } from "firebase/firestore";
import { v4 as uuidv4 } from 'uuid';

import { db } from "@/lib/firebase";
import { useAuth } from "./auth-provider";
import { processTaskWithAI } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const formSchema = z.object({
  taskText: z.string().min(3, {
    message: "Task must be at least 3 characters.",
  }),
});

export function TaskForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      taskText: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not authenticated",
        description: "You must be logged in to create a task.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const aiProcessedData = await processTaskWithAI(values.taskText);

      const taskId = uuidv4();
      const taskDocRef = doc(db, "tasks", taskId);
      
      await setDoc(taskDocRef, {
        ...aiProcessedData,
        id: taskId,
        userId: user.uid,
        timestamp: serverTimestamp(),
        pattern_count: 0,
        completed: false,
      });

      toast({
        title: "Task created",
        description: "Your new task has been added.",
      });
      form.reset();
    } catch (error) {
      console.error("Error creating task:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with your request.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Add a new task</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="taskText"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Schedule a meeting with the team for tomorrow at 2 PM to discuss the project."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {isSubmitting ? "Processing..." : "Add Task with AI"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
