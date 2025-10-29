import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Plus, Trash2, LogOut } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';

const DailyPlanner = () => {
  const { user, signOut } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [lastResetDate, setLastResetDate] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [loading, setLoading] = useState(true);

  // Load tasks from Supabase and handle daily reset
  useEffect(() => {
    if (!user) return;

    const loadTasks = async () => {
      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

        // Fetch tasks from Supabase
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', user.id)
          .order('order_position', { ascending: true });

        if (error) {
          console.error('Error loading tasks:', error);
          return;
        }

        // Check if we need to reset tasks for a new day
        if (data && data.length > 0) {
          const lastReset = data[0].last_reset_date;

          if (lastReset !== today) {
            // New day - delete all old tasks
            const { error: deleteError } = await supabase
              .from('tasks')
              .delete()
              .eq('user_id', user.id);

            if (deleteError) {
              console.error('Error resetting tasks:', deleteError);
            }

            setTasks([]);
            setLastResetDate(today);
          } else {
            // Same day - load existing tasks
            setTasks(data);
            setLastResetDate(today);
          }
        } else {
          setLastResetDate(today);
        }
      } catch (error) {
        console.error('Error in loadTasks:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, [user]);

  // Add new task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (newTask.trim() && user) {
      try {
        const today = new Date().toISOString().split('T')[0];
        const newTaskData = {
          user_id: user.id,
          text: newTask.trim(),
          completed: false,
          order_position: tasks.length,
          last_reset_date: today
        };

        const { data, error } = await supabase
          .from('tasks')
          .insert([newTaskData])
          .select()
          .single();

        if (error) {
          console.error('Error adding task:', error);
          return;
        }

        setTasks([...tasks, data]);
        setNewTask('');
      } catch (error) {
        console.error('Error in handleAddTask:', error);
      }
    }
  };

  // Toggle task completion
  const toggleTask = async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      const { error } = await supabase
        .from('tasks')
        .update({ completed: !task.completed })
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error toggling task:', error);
        return;
      }

      setTasks(tasks.map(t =>
        t.id === taskId
          ? { ...t, completed: !t.completed }
          : t
      ));
    } catch (error) {
      console.error('Error in toggleTask:', error);
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting task:', error);
        return;
      }

      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error('Error in deleteTask:', error);
    }
  };

  // Handle drag and drop reordering
  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(tasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update local state immediately for responsive UI
    setTasks(items);

    // Update order positions in Supabase
    try {
      const updates = items.map((task, index) => ({
        id: task.id,
        order_position: index
      }));

      for (const update of updates) {
        await supabase
          .from('tasks')
          .update({ order_position: update.order_position })
          .eq('id', update.id)
          .eq('user_id', user.id);
      }
    } catch (error) {
      console.error('Error updating task order:', error);
    }
  };

  // Start editing a task
  const startEditing = (task) => {
    setEditingId(task.id);
    setEditingText(task.text);
  };

  // Save edited task
  const saveEdit = async (taskId) => {
    if (!editingText.trim()) {
      cancelEdit();
      return;
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ text: editingText.trim() })
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating task text:', error);
        return;
      }

      setTasks(tasks.map(task =>
        task.id === taskId ? { ...task, text: editingText.trim() } : task
      ));
      setEditingId(null);
      setEditingText('');
    } catch (error) {
      console.error('Error in saveEdit:', error);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  // Determine heading based on whether tasks exist
  const heading = tasks.length === 0 
    ? "What are we going to do today?" 
    : "Today's Tasks";

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="card h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card h-full flex flex-col">
      {/* Header with user info and logout */}
      <div className="flex justify-between items-start mb-4">
        <h1 className="heading-main">
          {heading}
        </h1>
        <div className="flex items-center gap-3">
          {user?.user_metadata?.avatar_url && (
            <img
              src={user.user_metadata.avatar_url}
              alt="User avatar"
              className="w-8 h-8 rounded-full"
            />
          )}
          <button
            onClick={handleSignOut}
            className="text-gray-400 hover:text-purple-400 transition-colors duration-200 p-2 hover:bg-purple-900/30 rounded-lg"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Task input form */}
      <form onSubmit={handleAddTask} className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task..."
            className="input-field flex-1"
            autoFocus
          />
          <button
            type="submit"
            className="btn-accent flex items-center gap-2"
          >
            <Plus size={20} />
            Add
          </button>
        </div>
      </form>

      {/* Tasks list with drag and drop */}
      <div className="task-list min-h-[120px]">
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="tasks">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-3"
              >
                {tasks.length === 0 ? (
                  <div className="text-center text-gray-400 mt-8">
                    <p className="text-lg">No tasks yet. Start by adding one above!</p>
                  </div>
                ) : (
                  tasks.map((task, index) => (
                    <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{
                            ...provided.draggableProps.style,
                            userSelect: 'none',
                            willChange: 'transform',
                          }}
                          className={`bg-[#23263a] rounded-xl p-4 flex items-center gap-4 transition-all duration-300 ease-in-out cursor-grab select-none border-2 ${
                            snapshot.isDragging
                              ? 'shadow-2xl scale-105 z-20 border-purple-400'
                              : 'hover:shadow-lg hover:scale-[1.02] border-transparent'
                          } ${task.completed ? 'opacity-60' : ''}`}
                        >
                          {/* Custom styled checkbox */}
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTask(task.id)}
                            className="task-checkbox"
                          />
                          
                          {/* Task text with inline editing */}
                          <span className="flex-1">
                            {editingId === task.id ? (
                              <input
                                type="text"
                                value={editingText}
                                autoFocus
                                onChange={e => setEditingText(e.target.value)}
                                onBlur={() => saveEdit(task.id)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') saveEdit(task.id);
                                  if (e.key === 'Escape') cancelEdit();
                                }}
                                className="input-field bg-[#23263a] px-2 py-1 text-lg"
                              />
                            ) : (
                              <span
                                className={`text-lg transition-all duration-200 cursor-pointer ${
                                  task.completed 
                                    ? 'line-through text-gray-500' 
                                    : 'text-gray-100'
                                }`}
                                onClick={() => startEditing(task)}
                                tabIndex={0}
                                role="button"
                                aria-label="Edit task"
                              >
                                {task.text}
                              </span>
                            )}
                          </span>
                          
                          {/* Delete button */}
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-gray-400 hover:text-purple-400 transition-colors duration-200 p-1"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
};

export default DailyPlanner; 