import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Brain, ArrowRight } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="min-h-screen flex items-center justify-center bg-background">
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-8">
            <Brain className="h-16 w-16 text-primary mx-auto mb-4" />
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Your AI Career Navigator
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Get personalized career guidance powered by advanced AI technology
            </p>
          </div>
          <div className="flex justify-center">
            <Link to="/chat">
              <Button size="lg" className="text-lg px-8 py-3">
                Start Chat
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;