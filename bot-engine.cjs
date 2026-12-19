const { timestamp } = require('rxjs');

const pathfinder = require('mineflayer-pathfinder').pathfinder;
const Movements = require('mineflayer-pathfinder').Movements;
const { GoalFollow } = require('mineflayer-pathfinder').goals;


let bot;
let mcData;
let logFn = console.log;

let botReady = false;
let botTask = "Nothing";
let isFollowingPlayer = false;
let isAllowedToStartFishing = false;
let isFishing = false;
let isDepositing = false;
let botFishingCooldown = 500;

function setLogFn(fn) {
  logFn = fn;
}

function setBotFishingCooldown(cooldown) {
  botFishingCooldown = cooldown;
}

function getIsAllowedToStartFishing() {
  return isAllowedToStartFishing;
}
function setIsAllowedToStartFishing(checked) {
  isAllowedToStartFishing = checked;
}

function setBot(botInstance, mcDataInstance) {
  bot = botInstance;
  mcData = mcDataInstance;
}

function getSupportedVersions() {
  const mineflayer = require('mineflayer');
  return mineflayer.testedVersions
}

function getBot() {
  return bot;
}

function setBotTask(task) {
  botTask = task;
}

function getBotTask() {
  return botTask;
}

function stopCurrentTask() {
  switch (botTask) {
    case "Fishing":
      stopFishing();
      break;
    case "Following":
      stopFollowingPlayer();
      break;
    default:
      break;
  }


}

function getBotHead() {
  if (!bot || !bot.username) {
    logFn({
      msg: "Bot head not found!",
      timestamp: getLogTime(),
      level: "error"
    })
    return null;
  }
  return "https://mc-heads.net/avatar/" + bot.username;
}

function getIsFishing() {
  return isFishing;
}

function getIsFollowingPlayer() {
  return isFollowingPlayer;
}

function setBotReady(v) {
  botReady = v;
}

function getBotReady() {
  return botReady;
}

function showHelp() {
  let help = "Available commands: ";
  getCommands().forEach(command => {
    help += " " + command.name + ",";
  })
  logFn({
    msg: help,
    timestamp: getLogTime(),
    level: "info"
  })
}

function getCommands() {
  return [
    { name: "!start",desc: "start fishing",args: ["start"],onlyCli: false},
    { name: "!help",desc: "show available commands",args: ["help"],onlyCli: true},
    { name: "!deposit",desc: "deposit loot to a chest",args: ["deposit","itenName"],onlyCli: false},
    { name: "!show inventory",desc: "list every item with name,count and slot number",args: ["show inventory"],onlyCli: true},
    { name: "!stop",desc: "stop the current task",args: ["stop"],onlyCli: false},
    { name: "!follow",desc: "follow a player",args: ["follow","playerName"],onlyCli: false},
    { name: "!drop",desc: "drop an item",args: ["drop","itemName"],onlyCli: false},
  ]
}

async function depositLoot() {
  let wasFishing = false;
  if (!botReady) {
    logFn({
      msg: "Bot is not ready",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }
  const itemsToDeposit = bot.inventory.slots.filter(x => x != null && x.name != "fishing_rod")
  .map(x => [x.type, { name: x.displayName, type: x.type }]);
  const uniqueItemsToDeposit = [...new Map(itemsToDeposit).values()];

  if (itemsToDeposit.length == 0) {
    logFn({
      msg: "No loot to deposit",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }

  const maxDistance = 6;

  const chest = await bot.findBlock({
    point: bot.entity.position,
    matching: (block) => block.name === 'chest',
    maxDistance: maxDistance
  });
  if (!chest) {
    logFn({
      msg: "No chest found nearby!",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }

  if (isFishing) {
    wasFishing = true;
    stopFishing();
  }

  if (isFollowingPlayer) {
    stopFollowingPlayer();
  }

  await bot.lookAt(chest.position);
  const chestContainer = await bot.openChest(chest);
  for (const item  of uniqueItemsToDeposit) {
    const countOfItem = bot.inventory.count(item.type)
    try {
      await chestContainer.deposit(item.type, null, countOfItem);
      isDepositing = true;
      logFn({
        msg: "Deposited " + countOfItem + " " + item.name,
        timestamp: getLogTime(),
        level: "info"
      })
    } catch (err) {
      logFn({
        msg: "Item could not be deposited!",
        timestamp: getLogTime(),
        level: "warn"
      });
    }
  }

  chestContainer.close();
  isDepositing = false;
  await checkForWaterNearby();
  if (wasFishing) {
    startFishing();
  }
}

async function dropItem(name) {
  const itemToDrop = bot.inventory.slots.find(item => item != null && item.name == name);
  if (!itemToDrop) {
    logFn({
      msg: "Please provide an item name!",
      timestamp: getLogTime(),
      level: "warn"
    })
    return;
  }

  const countOfItem = bot.inventory.count(itemToDrop.type)
  try {
    await bot.toss(itemToDrop.type,itemToDrop.metadata,countOfItem);
    logFn({
      msg: "Dropped " + countOfItem + " " + itemToDrop.displayName ,
      timestamp: getLogTime(),
      level: "info"
    })
  } catch (error) {
    logFn({
      msg: error.message,
      timestamp: getLogTime(),
      level: "error"
    })
  }
}

function followPlayer(playerName) {
  if (!bot) {
    logFn({
      msg: "Bot not found!",
      timestamp: getLogTime(),
      level: "error"
    });
    return;
  }
  if (!playerName) {
    logFn({
      msg: "No player specified!",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }
  if (isFishing) {
    stopFishing();
  }
  bot.loadPlugin(pathfinder);
  const playerEntity = bot.nearestEntity(e => e.type == "player" && e.username == playerName);
  if (!playerEntity) {
    logFn({
      msg: "No player found nearby! Player " + playerName + " needs to be within render distance",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }
  logFn({
    msg: "Lead the way " + playerName + "!",
    timestamp: getLogTime(),
    level: "info"
  });
  isFollowingPlayer = true;
  bot.pathfinder.setMovements(new Movements(bot, mcData));
  bot.pathfinder.setGoal(new GoalFollow(playerEntity, 1), true);
}

function stopFollowingPlayer() {
  if (!bot.pathfinder) {
    return;
  }
  logFn({
    msg: "Bot Stopped following player",
    timestamp: getLogTime(),
    level: "info"
  });
  isFollowingPlayer = false;
  bot.pathfinder.stop();
  bot.pathfinder.setGoal(null);
}

function stopFishing() {
  bot.removeListener("playerCollect", onCollect);
  if (isFishing) {
    bot.activateItem();
    isFishing = false;
  }
}

function getLogTime() {
    const date = new Date();
    return date.getHours().toString().padStart(2,"0") + ":" + date.getMinutes().toString().padStart(2,"0") + ":" + date.getSeconds().toString().padStart(2,"0") ;
}


async function startFishing() {
  if (isFishing) {
    stopFishing();
    return;
  }
  const hasRod = checkForFishingRodInInventory();
  if (!hasRod) {
    logFn({
      msg: "Bot has no fishing rod in his inventory",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }

  if (bot.food < 20) {
    logFn({
      msg: "I need to eat! Hunger: " + bot.food,
      timestamp: getLogTime(),
      level: "warn"
    });
    await eat();
  }
  isFishing = true;
  bot.removeListener("playerCollect", onCollect);
  bot.on("playerCollect", onCollect);
  try {
    await bot.equip(bot.registry.itemsByName.fishing_rod.id, 'hand');
    await bot.fish();
  } catch (err) {
    logFn({
      msg: "Bot Stopped fishing",
      timestamp: getLogTime(),
      level: "info"
    });
  }
  isFishing = false;
}

function checkForFishingRodInInventory() {
  const rodName = "fishing_rod";
  if (!bot) {
    return false;
  }
  const items = bot.inventory.slots.filter(x => x != null);
  if (items.some(x => x.name == rodName)) {
    return true;
  }
}

async function checkForWaterNearby() {
  try {
    const maxDistance = 10;
    const waterBlock = await bot.findBlock({
      point: bot.entity.position,
      matching: (block) => block.name === 'water',
      maxDistance: maxDistance
    });
    if (!waterBlock) {
      logFn({
        msg: "No water found in distance of " + maxDistance + " blocks",
        timestamp: getLogTime(),
        level: "warn"
      });
      return false;
    }
    await bot.lookAt(waterBlock.position.offset(0.5, 2, 0.5), false);
    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
}


async function onCollect(player, entity) {
  if (player !== bot.entity) return;
  if (entity.type == "orb" || entity.name == 'experience_orb') return;

  const slots = bot.inventory.slots.filter(x => x != null);
  const itemId = entity.metadata.at(-1).itemId;
  const item = slots.find(x => x.type == itemId);

  if (!item) {
    setTimeout(() => startFishing(), botFishingCooldown);
    return;
  }

  bot.removeListener("playerCollect", onCollect);

  const totalCount = slots.filter(x => x.displayName == item.displayName).reduce((sum, x) => sum + x.count, 0) + 1;

  const lootLog = {
    timestamp: getLogTime(),
    name: item.name,
    displayName: item.displayName,
    count: totalCount,
    img: null,
    msg: "Caught " + item.displayName + " (" + totalCount + ")",
    level: "loot"
  }
  logFn(lootLog);

  setTimeout(() => startFishing(), botFishingCooldown);
}

async function eat() {
  stopFishing();
  const slots = bot.inventory.slots;
  const items = slots.filter(x => x != null && bot.registry.foodsByName[x.name]);

  if (items.length == 0) {
    logFn({
      msg: "No food in my inventory.",
      timestamp: getLogTime(),
      level: "warn"
    });
    return;
  }

  try {
    await bot.equip(items[0], 'hand');
  } catch (err) {
    return logFn({
      msg: err.message,
      timestamp: getLogTime(),
      level: "error"
    });
  }

  try {
    await bot.consume();
  } catch (err) {
    logFn({
      msg: err.message,
      timestamp: getLogTime(),
      level: "error"
    });
  }
}

module.exports = {
  setLogFn,
  setBot,
  getBot,
  getIsFishing,
  setBotReady,
  followPlayer,
  stopFollowingPlayer,
  stopFishing,
  startFishing,
  checkForFishingRodInInventory,
  checkForWaterNearby,
  onCollect,
  eat,
  getLogTime,
  getBotReady,
  getSupportedVersions,
  depositLoot,
  getCommands,
  getIsFollowingPlayer,
  setBotTask,
  stopCurrentTask,
  setBotFishingCooldown,
  dropItem,
  showHelp,
  getBotHead,
  getBotTask,
  setIsAllowedToStartFishing,
  getIsAllowedToStartFishing
};
