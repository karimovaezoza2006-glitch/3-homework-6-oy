// Yangi, to'liq qayta ishlab chiqilgan Todo App
// useContext + useReducer + Tailwind + Material UI + AOS bilan

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
} from "react";
import AOS from "aos";
import "aos/dist/aos.css";

// Material UI
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Checkbox from "@mui/material/Checkbox";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";

// Icons
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";



const TodoContext = createContext();

const initialState = {
  todos: [],
  selected: [],
};

function reducer(state, action) {
  switch (action.type) {
    case "ADD":
      return {
        ...state,
        todos: [
          ...state.todos,
          {
            id: Date.now(),
            text: action.text,
            done: false,
            important: false,
            created: new Date().toLocaleString(),
          },
        ],
      };

    case "DELETE":
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.id),
      };

    case "EDIT":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.id ? { ...t, text: action.text } : t
        ),
      };

    case "TOGGLE_DONE":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.id ? { ...t, done: !t.done } : t
        ),
      };

    case "TOGGLE_IMPORTANT":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.id ? { ...t, important: !t.important } : t
        ),
      };

    case "SELECT":
      return {
        ...state,
        selected: state.selected.includes(action.id)
          ? state.selected.filter((x) => x !== action.id)
          : [...state.selected, action.id],
      };

    case "BULK_DONE":
      return {
        ...state,
        todos: state.todos.map((t) =>
          state.selected.includes(t.id) ? { ...t, done: true } : t
        ),
        selected: [],
      };

    case "BULK_DELETE":
      return {
        ...state,
        todos: state.todos.filter((t) => !state.selected.includes(t.id)),
        selected: [],
      };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [input, setInput] = useState("");
  const [edit, setEdit] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    AOS.init({ duration: 600 });
  }, []);

  const addTodo = () => {
    if (input.trim() === "") return;
    dispatch({ type: "ADD", text: input });
    setInput("");
  };

  return (
    <TodoContext.Provider value={{ state, dispatch }}>
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-4xl font-bold text-center text-blue-600">Todo List</h1>
          <p className="text-center text-gray-600 -mt-3">
            Tailwind, Material UI, AOS va zamonaviy arxitektura.
          </p>

          {/* Input Panel */}
          <Paper className="p-4 flex gap-3 items-center shadow-lg" data-aos="fade-up">
            <TextField
              label="Yangi vazifa"
              fullWidth
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button variant="contained" onClick={addTodo}>
              <AddIcon /> Qo'shish
            </Button>
          </Paper>

          {/* Todo List */}
          <Paper className="p-4 shadow-xl" data-aos="fade-up">
            <List className="space-y-2">
              {state.todos.map((t) => (
                <ListItem
                  key={t.id}
                  className="rounded-lg border hover:bg-gray-100"
                >
                  <Checkbox
                    checked={t.done}
                    onChange={() => dispatch({ type: "TOGGLE_DONE", id: t.id })}
                  />

                  <ListItemText
                    primary={t.text}
                    secondary={t.created}
                    className={t.done ? "line-through text-gray-400" : ""}
                  />

                  <Tooltip title="Muhim belgilash">
                    <IconButton
                      onClick={() => dispatch({ type: "TOGGLE_IMPORTANT", id: t.id })}
                    >
                      {t.important ? (
                        <StarIcon className="text-yellow-500" />
                      ) : (
                        <StarBorderIcon />
                      )}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Tahrirlash">
                    <IconButton
                      onClick={() => {
                        setEdit(t.id);
                        setEditText(t.text);
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="O'chirish">
                    <IconButton
                      onClick={() => dispatch({ type: "DELETE", id: t.id })}
                    >
                      <DeleteIcon className="text-red-500" />
                    </IconButton>
                  </Tooltip>

                  <Checkbox
                    checked={state.selected.includes(t.id)}
                    onChange={() => dispatch({ type: "SELECT", id: t.id })}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>

          {/* Bulk Actions */}
          {state.selected.length > 0 && (
            <Paper className="p-4 shadow-lg flex justify-between" data-aos="fade-up">
              <Button
                variant="contained"
                color="success"
                onClick={() => dispatch({ type: "BULK_DONE" })}
              >
                Tanlanganlarni bajarilgan deb belgilash
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={() => dispatch({ type: "BULK_DELETE" })}
              >
                Tanlanganlarni o'chirish
              </Button>
            </Paper>
          )}
        </div>

        {/* Edit Dialog */}
        <Dialog open={!!edit} onClose={() => setEdit(null)}>
          <DialogTitle>Vazifani tahrirlash</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEdit(null)}>Bekor qilish</Button>
            <Button
              onClick={() => {
                dispatch({ type: "EDIT", id: edit, text: editText });
                setEdit(null);
              }}
            >
              Saqlash
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </TodoContext.Provider>
  );
}
