import { describe, expect, it } from "vitest";
import { RobotModel } from "@robot-warehouse/common-types";
import { createRobotSchema } from "./schema";

const validModel = RobotModel.mule;

const errorMessages = (input: unknown): string[] => {
  const result = createRobotSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => i.message);
};

describe("createRobotSchema", () => {
  it.each(Object.values(RobotModel))("принимает модель %j", (model) => {
    expect(
      createRobotSchema.safeParse({ name: "Валли-1", model }).success,
    ).toBe(true);
  });

  it("обрезает пробелы по краям имени", () => {
    const result = createRobotSchema.parse({
      name: " Валли-1 ",
      model: validModel,
    });
    expect(result.name).toBe("Валли-1");
  });

  it.each(["", "a", "  ", " a "])(
    "отклоняет слишком короткое имя %j",
    (name) => {
      expect(errorMessages({ name, model: validModel })).toEqual([
        "Минимум 2 символа",
      ]);
    },
  );

  it("принимает имя длиной от 2 до 100 символов", () => {
    expect(errorMessages({ name: "ab", model: validModel })).toEqual([]);
    expect(errorMessages({ name: "a".repeat(100), model: validModel })).toEqual(
      [],
    );
  });

  it("не принимает имя длиной более 100 символов", () => {
    expect(errorMessages({ name: "a".repeat(101), model: validModel })).toEqual(
      ["Максимум 100 символов"],
    );
  });

  it.each([["tractor"], [undefined], [null]])(
    "отклоняет недопустимую модель %j",
    (model) => {
      expect(errorMessages({ name: "Валли-1", model })).toEqual([
        "Выберите модель",
      ]);
    },
  );

  it("отклоняет ввод без имени", () => {
    expect(errorMessages({ model: validModel })).not.toEqual([]);
  });
});
