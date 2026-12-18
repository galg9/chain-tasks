// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TodoList {
    struct Task {
        uint256 id;
        string description;
        bool completed;
        address creator;
    }

    Task[] private tasks;

    event TaskCreated(
        uint256 indexed id,
        string description,
        address indexed creator
    );

    event TaskUpdated(uint256 indexed id, bool completed);

    function addTask(string calldata _description) external {
        require(bytes(_description).length > 0, "Description cannot be empty");

        uint256 taskId = tasks.length;

        tasks.push(
            Task({
                id: taskId,
                description: _description,
                completed: false,
                creator: msg.sender
            })
        );

        emit TaskCreated(taskId, _description, msg.sender);
    }

    function getTasks() external view returns (Task[] memory) {
        return tasks;
    }

    function setCompleted(uint256 _taskId, bool _completed) external {
        require(_taskId < tasks.length, "Task does not exist");

        tasks[_taskId].completed = _completed;
        emit TaskUpdated(_taskId, _completed);
    }

    function getTaskCount() external view returns (uint256) {
        return tasks.length;
    }
}
