import React, { useReducer, useEffect, useRef } from "react";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const initialState = {
  mode: "free",
  missionIndex: 0,
  position: { x: 240, y: 70 },
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_MODE":
      return { ...state, mode: action.payload };
    case "NEXT_MISSION":
      return {
        ...state,
        missionIndex: (state.missionIndex + 1) % missions.length,
      };
    case "MOVE":
      return {
        ...state,
        position: {
          x: state.position.x + action.payload.dx,
          y: state.position.y + action.payload.dy,
        },
      };
    default:
      return state;
  }
}

const missions = [
  {
    text: "Пройди через перше кільце!",
    obstacle: <div className="w-[40px] h-[40px] border-4 border-red-500 rounded-full"></div>,
    position: { top: "20px", left: "100px" },
  },
  {
    text: "Об'їдь надувного бегемота!",
    obstacle: <div className="w-[30px] h-[30px] bg-purple-400 rounded-full"></div>,
    position: { top: "60px", left: "200px" },
  },
  {
    text: "Пройди між двома качечками!",
    obstacle: (
      <>
        <div className="w-[25px] h-[25px] bg-yellow-400 rounded-full absolute left-[120px] top-[90px]"></div>
        <div className="w-[25px] h-[25px] bg-yellow-400 rounded-full absolute left-[160px] top-[90px]"></div>
      </>
    ),
    position: {},
  },
  {
    text: "Підпливи до прапорця в центрі!",
    obstacle: <div className="w-[10px] h-[40px] bg-red-600 absolute left-[245px] top-[55px]"></div>,
    position: {},
  },
];

export default function RCBoatGame() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const currentMission = missions[state.missionIndex];

  const moveSoundRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      let dx = 0, dy = 0;
      switch (e.key) {
        case "ArrowUp":
          dy = -5;
          break;
        case "ArrowDown":
          dy = 5;
          break;
        case "ArrowLeft":
          dx = -5;
          break;
        case "ArrowRight":
          dx = 5;
          break;
        default:
          return;
      }
      dispatch({ type: "MOVE", payload: { dx, dy } });
      if (moveSoundRef.current) {
        moveSoundRef.current.currentTime = 0;
        moveSoundRef.current.play();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-blue-100 p-4">
      <audio ref={moveSoundRef} src="/sounds/move.mp3" preload="auto" />

      <div className="flex justify-between mb-4">
        <Button onClick={() => dispatch({ type: "SET_MODE", payload: "free" })}>
          Вільне плавання
        </Button>
        <Button onClick={() => dispatch({ type: "SET_MODE", payload: "mission" })}>
          Місії
        </Button>
      </div>

      <Card className="bg-white shadow-xl rounded-2xl overflow-hidden">
        <CardContent className="relative aspect-[10/3]">
          <div className="absolute inset-0 flex justify-center items-center">
            <div className="w-[500px] h-[150px] bg-blue-300 rounded-full relative overflow-hidden">
              <motion.div
                className="w-[20px] h-[5px] bg-yellow-400 border border-black absolute rotate-45"
                animate={state.mode === "free" ? { x: [0, 20, -20, 0] } : false}
                transition={state.mode === "free" ? { repeat: Infinity, duration: 4 } : {}}
                style={{ left: state.position.x, top: state.position.y }}
              />

              {state.mode === "mission" && currentMission.obstacle && (
                <div className="absolute" style={currentMission.position}>
                  {currentMission.obstacle}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {state.mode === "mission" && (
        <div className="mt-4 text-xl font-semibold text-center">
          {currentMission.text}
          <div className="mt-2">
            <Button onClick={() => dispatch({ type: "NEXT_MISSION" })}>
              Наступна місія
            </Button>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-green-300 h-24 rounded-xl shadow-inner flex items-center justify-center">
          Кущі
        </div>
        <div className="bg-green-500 h-24 rounded-xl shadow-inner flex items-center justify-center">
          Квіти
        </div>
        <div className="bg-green-700 h-24 rounded-xl shadow-inner flex items-center justify-center text-white">
          Хвойні дерева
        </div>
      </div>
    </div>
  );
}
