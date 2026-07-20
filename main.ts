// Builtin modules
import { delay } from "@std/async/delay";

// Third party modules
import {
  ConfigLoader,
  type ConfigOptionRule,
  type ConfigRule,
} from "@um7a/config-loader";
import {
  createCheckbox,
  createPasswordInput,
  createProgressBar,
  createSelect,
  createSpinner,
  createTaskSpinner,
  createTextInput,
} from "@um7a/cui-widgets";

// Local modules
import denoConfig from "./deno.json" with { type: "json" };

const appName = "app";

type StatusResult = "succeed" | "stop" | "fail";

function validateStatusResult(value: unknown): StatusResult {
  if (value !== "succeed" && value !== "stop" && value !== "fail") {
    throw new Error("result must be one of: succeed, stop, fail");
  }
  return value;
}

function createStatusResultOption(
  key: string,
  shortArgKey: string,
  longArgKey: string,
  envKey: string,
  configKey: string,
): ConfigOptionRule {
  return {
    key,
    argKeys: { short: shortArgKey, long: longArgKey },
    envKey,
    configKey,
    valueType: "string",
    defaultValue: "succeed",
    description: "Result (succeed, stop, fail)",
    validator: validateStatusResult,
  };
}

const rule: ConfigRule = {
  global: {
    configFileProvider: {
      argKeys: { short: "c", long: "config" },
      envKey: "APP_CONFIG_FILE",
      generator: {
        argKeys: { long: "init" },
      },
    },
    options: [
      {
        key: "version",
        argKeys: { short: "v", long: "version" },
        valueType: "boolean",
        defaultValue: false,
        description: "Show version.",
      },
      createStatusResultOption(
        "spinnerResult",
        "s",
        "spinner-result",
        "APP_SPINNER_RESULT",
        "spinner.result",
      ),
      createStatusResultOption(
        "progressBarResult",
        "p",
        "progress-bar-result",
        "APP_PROGRESS_BAR_RESULT",
        "progressBar.result",
      ),
      createStatusResultOption(
        "taskSpinnerResult",
        "t",
        "task-spinner-result",
        "APP_TASK_SPINNER_RESULT",
        "taskSpinner.result",
      ),
    ],
    commands: [
      {
        command: "spinner",
        description: "Run spinner sample",
      },
      {
        command: "progress-bar",
        description: "Run progress bar sample",
      },
      {
        command: "task-spinner",
        description: "Run task spinner sample",
      },
      {
        command: "select",
        description: "Run select sample",
      },
      {
        command: "checkbox",
        description: "Run checkbox sample",
      },
      {
        command: "text-input",
        description: "Run text input sample",
      },
      {
        command: "password-input",
        description: "Run password input sample",
      },
    ],
  },
};

async function loadConfig(rule: ConfigRule): Promise<ConfigLoader> {
  const config = new ConfigLoader(rule);

  try {
    await config.load();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    console.error();
    console.error(config.genHelpMessage("app"));
    console.error();
    Deno.exit(1);
  }
  return config;
}

async function runSpinnerSample(result: StatusResult): Promise<void> {
  const spinner = createSpinner("Spinner running...").start();
  await delay(2_000);

  switch (result) {
    case "succeed":
      spinner.succeed("Spinner completed");
      break;
    case "stop":
      spinner.stop("Spinner stopped");
      break;
    case "fail":
      spinner.fail("Spinner failed");
      break;
  }
}

async function runProgressBarSample(result: StatusResult): Promise<void> {
  const finalProgress = result === "succeed" ? 100 : 65;
  const progressBar = createProgressBar({
    text: "Progress bar running",
    total: 100,
  }).start();

  for (let progress = 0; progress <= finalProgress; progress += 5) {
    progressBar.update(progress);
    await delay(50);
  }

  switch (result) {
    case "succeed":
      progressBar.succeed("Progress bar completed");
      break;
    case "stop":
      progressBar.stop("Progress bar stopped at 65%");
      break;
    case "fail":
      progressBar.fail("Progress bar failed at 65%");
      break;
  }
}

async function runTaskSpinnerSample(result: StatusResult): Promise<void> {
  const taskSpinner = createTaskSpinner("Tasks running...");
  const downloadTaskId = taskSpinner.addTask("Download files");
  const installTaskId = taskSpinner.addTask("Install files");
  taskSpinner.start();
  taskSpinner.startTask(downloadTaskId);

  await delay(1_000);
  taskSpinner.succeedTask(downloadTaskId, "Files downloaded");
  taskSpinner.startTask(installTaskId);
  await delay(1_000);

  switch (result) {
    case "succeed":
      taskSpinner.succeedTask(installTaskId, "Files installed");
      taskSpinner.succeed("All tasks completed");
      break;
    case "stop":
      taskSpinner.stopTask(installTaskId, "Installation stopped");
      taskSpinner.stop("Tasks stopped");
      break;
    case "fail":
      taskSpinner.failTask(installTaskId, "Installation failed");
      taskSpinner.fail("Tasks failed");
      break;
  }
}

async function runSelectSample(): Promise<void> {
  const selectResult = await createSelect({
    message: "Choose a color",
    choices: [
      { label: "Red", value: "red" },
      { label: "Green", value: "green", hint: "(recommended)" },
      { label: "Blue", value: "blue" },
    ],
    initialIndex: 1,
  }).run();
  console.error(`Selected color: ${selectResult.value}`);
}

async function runCheckboxSample(): Promise<void> {
  const checkboxResult = await createCheckbox({
    message: "Choose features (space to toggle, enter to confirm)",
    choices: [
      {
        label: "Logging",
        value: "logging",
        isChecked: true,
      },
      {
        label: "Metrics",
        value: "metrics",
        isChecked: false,
      },
      {
        label: "Tracing",
        value: "tracing",
        hint: "(experimental)",
        isChecked: false,
      },
    ],
  }).run();
  console.error(
    `Selected features: ${checkboxResult.choices.map((choice) => choice.value).join(", ") ||
    "none"
    }`,
  );
}

async function runTextInputSample(): Promise<void> {
  const textInputResult = await createTextInput({
    message: "Enter your name",
    initialValue: "",
    defaultValue: "No name",
    placeholder: "Deno user",
  }).run();
  console.error(`Hello, ${textInputResult.value || "No name"}!`);
}

async function runPasswordInputSample(): Promise<void> {
  const passwordInputResult = await createPasswordInput({
    message: "Enter a password",
    initialValue: "",
  }).run();
  console.error(`Password length: ${passwordInputResult.value.length}`);
}

const config = await loadConfig(rule);

if (config.isHelp()) {
  console.error();
  console.error(config.genHelpMessage("app"));
  console.error();
  Deno.exit(0);
}

if (config.isGenerateConfig()) {
  try {
    console.error(config.genConfig().trimEnd());
    Deno.exit(0);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    Deno.exit(1);
  }
}

if (config.getBoolean("version")) {
  console.error(`${appName} ${denoConfig.version}`);
  Deno.exit(0);
}

console.error(`${appName} start.`);

switch (config.getCommand()) {
  case "spinner":
    await runSpinnerSample(
      validateStatusResult(config.getString("spinnerResult")),
    );
    break;
  case "progress-bar":
    await runProgressBarSample(
      validateStatusResult(config.getString("progressBarResult")),
    );
    break;
  case "task-spinner":
    await runTaskSpinnerSample(
      validateStatusResult(config.getString("taskSpinnerResult")),
    );
    break;
  case "select":
    await runSelectSample();
    break;
  case "checkbox":
    await runCheckboxSample();
    break;
  case "text-input":
    await runTextInputSample();
    break;
  case "password-input":
    await runPasswordInputSample();
    break;
  default:
    await runSpinnerSample(
      validateStatusResult(config.getString("spinnerResult")),
    );
    await runProgressBarSample(
      validateStatusResult(config.getString("progressBarResult")),
    );
    await runTaskSpinnerSample(
      validateStatusResult(config.getString("taskSpinnerResult")),
    );
    await runSelectSample();
    await runCheckboxSample();
    await runTextInputSample();
    await runPasswordInputSample();
}

console.error(`${appName} finish.`);
