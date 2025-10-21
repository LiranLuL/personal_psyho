import Header from "./components/Header";
import { TodoList } from "./components/TodoList";
import { ChatComponent } from "./components/ChatComponent";

export default function Home() {
  return (
    <>
      <Header />
      <div className="max-w-4xl mx-auto p-4 mt-4 space-y-6">
        {/* Todo List Section */}
        <div className="border rounded-md p-4">
          <h1 className="text-2xl text-white font-bold mb-4">
            Create a to-do list
          </h1>
          <TodoList />
        </div>

        {/* Chat Section */}
        <div className="border rounded-md p-4">
          <h2 className="text-xl text-white font-semibold mb-4">
            AI Помощник для управления задачами
          </h2>
          <ChatComponent />
        </div>
      </div>
    </>
  );
}
