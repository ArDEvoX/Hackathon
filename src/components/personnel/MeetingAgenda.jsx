import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Plus, GripVertical, Clock, Edit2, Trash2, Save, X } from 'lucide-react';

const MeetingAgenda = ({ client, data, onUpdate }) => {
  const [agendaItems, setAgendaItems] = useState(data?.agenda || []);
  const [newItem, setNewItem] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const addAgendaItem = () => {
    if (newItem.trim()) {
      const item = {
        id: `agenda_${Date.now()}`,
        text: newItem.trim(),
        duration: 5,
        completed: false,
        createdAt: new Date().toISOString()
      };
      
      const updatedItems = [...agendaItems, item];
      setAgendaItems(updatedItems);
      onUpdate('personnel', { ...data, agenda: updatedItems });
      setNewItem('');
    }
  };

  const updateAgendaItem = (id, updates) => {
    const updatedItems = agendaItems.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    setAgendaItems(updatedItems);
    onUpdate('personnel', { ...data, agenda: updatedItems });
  };

  const deleteAgendaItem = (id) => {
    const updatedItems = agendaItems.filter(item => item.id !== id);
    setAgendaItems(updatedItems);
    onUpdate('personnel', { ...data, agenda: updatedItems });
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const saveEdit = () => {
    if (editingText.trim()) {
      updateAgendaItem(editingId, { text: editingText.trim() });
    }
    setEditingId(null);
    setEditingText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const toggleCompleted = (id) => {
    const item = agendaItems.find(item => item.id === id);
    updateAgendaItem(id, { completed: !item.completed });
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(agendaItems);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setAgendaItems(items);
    onUpdate('personnel', { ...data, agenda: items });
  };

  const totalDuration = agendaItems.reduce((total, item) => total + (item.duration || 5), 0);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Meeting Agenda</h2>
          <p className="text-sm text-gray-600 mt-1">
            {agendaItems.length} items • Estimated duration: {totalDuration} minutes
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Clock size={16} />
          <span>Total time: {totalDuration} min</span>
        </div>
      </div>

      {/* Add New Item */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add an agenda item..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            onKeyPress={(e) => e.key === 'Enter' && addAgendaItem()}
          />
          <button
            onClick={addAgendaItem}
            disabled={!newItem.trim()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Agenda Items */}
      {agendaItems.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p>No agenda items</p>
          <p className="text-sm mt-1">Add items to structure your meeting</p>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="agenda-items">
            {(provided, snapshot) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`space-y-3 ${snapshot.isDraggingOver ? 'bg-blue-50 rounded-lg p-2' : ''}`}
              >
                {agendaItems.map((item, index) => (
                  <Draggable key={item.id} draggableId={item.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`flex items-center space-x-3 p-4 border rounded-lg transition-all ${
                          snapshot.isDragging
                            ? 'shadow-lg bg-white border-blue-300 rotate-1'
                            : item.completed
                            ? 'bg-green-50 border-green-200'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {/* Drag Handle */}
                        <div
                          {...provided.dragHandleProps}
                          className="cursor-move text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <GripVertical size={16} />
                        </div>

                        {/* Order Number */}
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>

                        {/* Checkbox */}
                        <button
                          onClick={() => toggleCompleted(item.id)}
                          className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                            item.completed
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-gray-300 hover:border-green-400'
                          }`}
                        >
                          {item.completed && <span className="text-xs">✓</span>}
                        </button>

                        {/* Content */}
                        <div className="flex-1">
                          {editingId === item.id ? (
                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                value={editingText}
                                onChange={(e) => setEditingText(e.target.value)}
                                className="flex-1 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                onKeyPress={(e) => e.key === 'Enter' && saveEdit()}
                                autoFocus
                              />
                              <button
                                onClick={saveEdit}
                                className="p-1 text-green-600 hover:bg-green-100 rounded"
                              >
                                <Save size={16} />
                              </button>
                              <button
                                onClick={cancelEdit}
                                className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              <span className={`${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                {item.text}
                              </span>
                              <div className="flex items-center space-x-2">
                                {/* Duration */}
                                <div className="flex items-center space-x-1 text-sm text-gray-500">
                                  <Clock size={14} />
                                  <input
                                    type="number"
                                    value={item.duration || 5}
                                    onChange={(e) => updateAgendaItem(item.id, { duration: parseInt(e.target.value) || 5 })}
                                    className="w-12 px-1 py-0.5 text-center border border-gray-300 rounded text-xs"
                                    min="1"
                                    max="120"
                                  />
                                  <span>min</span>
                                </div>
                                
                                {/* Actions */}
                                <button
                                  onClick={() => startEditing(item)}
                                  className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => deleteAgendaItem(item.id)}
                                  className="p-1 text-red-600 hover:bg-red-100 rounded"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Summary */}
      {agendaItems.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <span className="text-blue-800 font-medium">
                Summary: {agendaItems.length} items
              </span>
              <span className="text-blue-600">
                {agendaItems.filter(item => item.completed).length} completed
              </span>
            </div>
            <div className="text-blue-600">
              Total duration: {totalDuration} minutes
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingAgenda;
