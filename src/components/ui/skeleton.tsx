import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-muted",
        className
      )}
      {...props}
    />
  );
};

// Loading screen component
const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-background z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="relative mb-8">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          CareerAI
        </h2>
        <p className="text-muted-foreground">
          Initializing your AI career navigator...
        </p>
      </div>
    </div>
  );
};

export {
  Skeleton,
  LoadingScreen,
};
