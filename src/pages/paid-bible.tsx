import { useLocation } from "wouter";
import { BookOpen, ArrowLeft } from "lucide-react";

export default function PaidBiblePage() {
    const [, setLocation] = useLocation();

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1f36c7] via-[#0d8ecf] to-[#00b0d7] flex flex-col items-center justify-center px-6">
            <div className="text-center max-w-md">
                {/* Icon */}
                <div className="w-24 h-24 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-8 border border-white/30">
                    <BookOpen className="h-12 w-12 text-white" />
                </div>

                {/* Title */}
                <h1 className="text-4xl font-bold text-white mb-4">Paid Bible</h1>

                {/* Coming Soon Message */}
                <p className="text-white/90 text-xl font-semibold mb-3">
                    Coming Soon
                </p>

                <p className="text-white/70 text-base leading-relaxed mb-8">
                    Centralized system for tracking, validating, and reporting all assortment across channels. We're working hard to bring this feature to you.
                </p>

                {/* Back Button */}
                <button
                    onClick={() => setLocation("/home")}
                    className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 border border-white/30 hover:border-white/50 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Home
                </button>
            </div>
        </div>
    );
}
