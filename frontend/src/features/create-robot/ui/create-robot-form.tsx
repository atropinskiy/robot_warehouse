"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { type CreateRobot, createRobotSchema } from "../model/schema";
import { useCreateRobot } from "../model/use-create-robot";
import { ApiError } from "@/shared/api";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Text,
} from "@/shared/ui";
import { RobotCard } from "@/entities/robot";
import { RobotModel } from "@robot-warehouse/common-types";

const robotModels: RobotModel[] = [
  RobotModel.mule,
  RobotModel.lifter,
  RobotModel.picker,
];

export function CreateRobotForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateRobot>({
    resolver: zodResolver(createRobotSchema),
    defaultValues: { name: "" },
  });
  const { mutate, isPending } = useCreateRobot();

  const onSubmit = (values: CreateRobot) =>
    mutate(values, {
      onSuccess: () => reset(),
      onError: (error) => {
        if (error instanceof ApiError && error.status === 409) {
          setError("name", { message: "Робот с таким именем уже существует" });
        } else {
          setError("root", { message: error.message });
        }
      },
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Создание робота</CardTitle>
        <CardDescription>Введите имя и выберите модель</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Имя</Label>
            <Input
              id="name"
              type="text"
              autoComplete="off"
              placeholder="Мул-1"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && (
              <Text tone="danger" variant="caption">
                {errors.name.message}
              </Text>
            )}
          </div>
          <fieldset className="flex min-w-0 flex-col">
            <legend className="mb-1.5">Модель</legend>
            <div className="grid grid-cols-3 gap-3">
              {robotModels.map((model) => (
                <label
                  key={model}
                  className="cursor-pointer rounded-xl has-checked:ring-2 has-checked:ring-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <input
                    type="radio"
                    value={model}
                    className="sr-only"
                    {...register("model")}
                  />
                  <RobotCard robotModel={model} />
                </label>
              ))}
            </div>
            {errors.model && (
              <Text tone="danger" variant="caption">
                {errors.model.message}
              </Text>
            )}
          </fieldset>

          <Button type="submit" disabled={isPending} className="mt-1">
            {isPending ? "Создаём робота…" : "Создать робота"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
