const mongoose = require('mongoose');
const todoModel = require('../models/todo.model');

const createTodo = async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Title is required' });
        }

        const todo = await todoModel.create({
            title: title.trim(),
            user: req.user.id
        });

        return res.status(201).json({
            message: 'Todo created successfully',
            todo
        });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const getTodos = async (req, res) => {
    try {
        const todos = await todoModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 });

        return res.status(200).json({ todos });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const updateTodo = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, completed } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid todo id' });
        }

        const updateData = {};

        if (typeof title !== 'undefined') {
            if (!title || !title.trim()) {
                return res.status(400).json({ message: 'Title cannot be empty' });
            }
            updateData.title = title.trim();
        }

        if (typeof completed !== 'undefined') {
            if (typeof completed !== 'boolean') {
                return res.status(400).json({ message: 'Completed must be boolean' });
            }
            updateData.completed = completed;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: 'No valid fields provided to update' });
        }

        const todo = await todoModel.findOneAndUpdate(
            { _id: id, user: req.user.id },
            updateData,
            { new: true, runValidators: true }
        );

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        return res.status(200).json({
            message: 'Todo updated successfully',
            todo
        });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const deleteTodo = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid todo id' });
        }

        const todo = await todoModel.findOneAndDelete({ _id: id, user: req.user.id });

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        return res.status(200).json({ message: 'Todo deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    createTodo,
    getTodos,
    updateTodo,
    deleteTodo
};
