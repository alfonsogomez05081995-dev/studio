"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface TimelineProps extends React.HTMLAttributes<HTMLUListElement> {
  items: any[];
  children: (item: any, index: number) => React.ReactNode;
}

const Timeline = React.forwardRef<HTMLUListElement, TimelineProps>(
  ({ items, children, className, ...props }, ref) => {
    return (
      <ul ref={ref} className={cn("flex flex-col", className)} {...props}>
        {items.map((item, index) => children(item, index))}
      </ul>
    );
  }
);
Timeline.displayName = "Timeline";

const TimelineItem = React.forwardRef<HTMLLIElement, React.HTMLAttributes<HTMLLIElement>>(
  ({ className, ...props }, ref) => (
    <li ref={ref} className={cn("relative flex flex-col pb-8", className)} {...props} />
  )
);
TimelineItem.displayName = "TimelineItem";

const TimelineConnector = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("absolute top-5 left-[1.125rem] h-full w-px -translate-x-1/2 bg-border", className)}
      {...props}
    />
  )
);
TimelineConnector.displayName = "TimelineConnector";

const TimelineHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center gap-4", className)} {...props} />
  )
);
TimelineHeader.displayName = "TimelineHeader";

const TimelineIcon = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex h-9 w-9 items-center justify-center rounded-full border bg-background z-10", className)}
      {...props}
    />
  )
);
TimelineIcon.displayName = "TimelineIcon";

const TimelineTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("font-semibold", className)} {...props} />
  )
);
TimelineTitle.displayName = "TimelineTitle";

const TimelineDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
  )
);
TimelineDescription.displayName = "TimelineDescription";

const TimelineContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("pl-16 pt-2", className)} {...props} />
  )
);
TimelineContent.displayName = "TimelineContent";

export {
  Timeline,
  TimelineItem,
  TimelineConnector,
  TimelineHeader,
  TimelineIcon,
  TimelineTitle,
  TimelineDescription,
  TimelineContent,
};
