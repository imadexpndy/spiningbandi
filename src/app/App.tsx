import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Toaster } from "sonner";
import { Header } from "./components/header";
import { Landing } from "./components/landing";
import { Register } from "./components/register";
import { Play } from "./components/play";
import { Results } from "./components/results";
import { Leaderboard } from "./components/leaderboard";
import { useStore, store, getCurrentPlayer } from "./store";

export default function App() {
  const route = useStore((s) => s.route);
  const player = useStore((s) => getCurrentPlayer(s));

  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    if ((route === "play" || route === "results") && !player) {
      store.navigate("register");
    }
  }, [route, player]);

  return (
    <div className="min-h-screen text-foreground" style={{ background: "var(--background)" }}>
      <Header route={route} navigate={store.navigate} player={player} />
      <AnimatePresence mode="wait">
        <motion.div
          key={route}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {route === "landing" && <Landing />}
          {route === "register" && <Register />}
          {route === "play" && <Play />}
          {route === "results" && <Results />}
          {route === "leaderboard" && <Leaderboard />}
        </motion.div>
      </AnimatePresence>
      <Toaster
        theme="light"
        position="bottom-center"
        toastOptions={{
          style: {
            background: "rgba(255, 255, 255, 0.96)",
            border: "1px solid rgba(15, 23, 42, 0.08)",
            color: "#0f172a",
            boxShadow: "0 12px 40px -8px rgba(15, 23, 42, 0.18)",
            backdropFilter: "blur(10px)",
          },
        }}
      />
    </div>
  );
}
