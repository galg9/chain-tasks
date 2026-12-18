import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_TodoList } from "../generated/abis/TodoList.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

// Подготавливаем контракт для каждого теста.
async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });

  const { address, abi } = env.get<Abi_TodoList>("TodoList");
  const todoList = await ethers.getContractAt(abi, address);

  return { todoList };
}

describe("TodoList", function () {
  describe("Добавление задач", function () {
    it("Должен успешно добавлять новую задачу", async function () {
      const { todoList } = await networkHelpers.loadFixture(deployFixture);

      await todoList.addTask("Изучить Solidity");

      const tasks = await todoList.getTasks();

      expect(tasks.length).to.equal(1);
      expect(tasks[0].description).to.equal("Изучить Solidity");
      expect(tasks[0].completed).to.equal(false);
    });

    it("Не должен позволять добавлять пустую задачу", async function () {
      const { todoList } = await networkHelpers.loadFixture(deployFixture);

      await expect(todoList.addTask("")).to.be.revertedWith("Description cannot be empty");
    });
  });

  describe("Изменение статуса", function () {
    it("Должен позволять отмечать задачу выполненной", async function () {
      const { todoList } = await networkHelpers.loadFixture(deployFixture);

      await todoList.addTask("Подготовить проект");

      await todoList.setCompleted(0n, true);

      const tasks = await todoList.getTasks();

      expect(tasks[0].completed).to.equal(true);
    });

    it("Не должен изменять несуществующую задачу", async function () {
      const { todoList } = await networkHelpers.loadFixture(deployFixture);

      await expect(todoList.setCompleted(999n, true)).to.be.revertedWith("Task does not exist");
    });
  });

  describe("Подсчёт задач", function () {
    it("Должен возвращать правильное количество задач", async function () {
      const { todoList } = await networkHelpers.loadFixture(deployFixture);

      await todoList.addTask("Первая задача");
      await todoList.addTask("Вторая задача");
      await todoList.addTask("Третья задача");

      expect(await todoList.getTaskCount()).to.equal(3n);
    });
  });
});
