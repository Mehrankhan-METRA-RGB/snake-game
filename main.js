 
// import Phaser from 'phaser';

import Phaser from 'phaser';

class SnakeGame extends Phaser.Scene {
  constructor() {
    super('SnakeGame');
  }

  create() {
    this.tileSize = 16;
    this.gridWidth = Math.floor(this.sys.game.config.width / this.tileSize);
    this.gridHeight = Math.floor(this.sys.game.config.height / this.tileSize);

    // Snake start
    this.snake = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
      { x: 5, y: 8 },
      { x: 4, y: 8 }
    ];
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };

    // Initial speed
    this.moveDelay = 120;

    // Spawn bubble
    this.spawnBubble();

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();

    // Movement timer
    this.moveTimer = this.time.addEvent({
      delay: this.moveDelay,
      callback: this.moveSnake,
      callbackScope: this,
      loop: true
    });
 

    // Score
    this.score = 0;
    this.scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '18px', fill: '#fff' });

    // // Particle manager
    // this.particles = this.add.particles(0, 0, 'f', { // dummy key for config
    //   lifespan: 300,
    //   speed: { min: 50, max: 150 },
    //   scale: { start: 0.5, end: 0 },
    //   on: false
    // });
  }

  update() {
    // Direction change
    if (this.cursors.up.isDown && this.direction.y === 0) this.nextDirection = { x: 0, y: -1 };
    else if (this.cursors.down.isDown && this.direction.y === 0) this.nextDirection = { x: 0, y: 1 };
    else if (this.cursors.left.isDown && this.direction.x === 0) this.nextDirection = { x: -1, y: 0 };
    else if (this.cursors.right.isDown && this.direction.x === 0) this.nextDirection = { x: 1, y: 0 };

    // Clear frame
    this.cameras.main.setBackgroundColor('#04514cff');
    

    // Draw bubble
    // this.add.circle(
    //   this.bubble.x * this.tileSize + this.tileSize / 2,
    //   this.bubble.y * this.tileSize + this.tileSize / 2,
    //   this.bubble.radius,
    //   this.bubble.color
    // );

    // Draw snake
    this.renderSnake();

    // Draw score
    this.scoreText.setText(`Score: ${this.score}`)
    // this.add.text(10, 10, `Score: ${this.score}`, {
    //   fontFamily: 'ArcadeClassic, Arial, sans-serif',
    //   fontSize: '32px',
    //   fontStyle: 'bold',
    //   stroke: '#0000000e',
    //   strokeThickness: 6,
    //   fill: '#0b9f98ff',
    //   shadow: {
    //   offsetX: 2,
    //   offsetY: 2,
    //   color: '#333',
    //   blur: 4,
    //   stroke: true,
    //   fill: true
    //   }
    // }).setDepth(1);
    // this.add.text(10, 10, `Score: ${this.score}`, { fontSize: '18px', fill: '#f1f1f1ff' }).setDepth(1);
  }
  // this.children.removeAll();
  renderSnake() {
  if (this.snakeGraphics) this.snakeGraphics.clear();
  else this.snakeGraphics = this.add.graphics();

  this.snakeGraphics.clear();

  // Draw body
  for (let i = 1; i < this.snake.length; i++) {
    const part = this.snake[i];
    const nextPart = this.snake[i - 1];
    const x = (part.x * this.tileSize + nextPart.x * this.tileSize) / 2 + this.tileSize / 2;
    const y = (part.y * this.tileSize + nextPart.y * this.tileSize) / 2 + this.tileSize / 2;

    this.snakeGraphics.fillStyle(0x00aa00, 1);
    this.snakeGraphics.fillCircle(x, y, this.tileSize / 2.2);
  }

  // Draw head
  const head = this.snake[0];
  const headX = head.x * this.tileSize + this.tileSize / 2;
  const headY = head.y * this.tileSize + this.tileSize / 2;
  this.snakeGraphics.fillStyle(0x228B22, 1);
  this.snakeGraphics.fillCircle(headX, headY, this.tileSize / 1.8);

  // Eyes
  const eyeOffset = this.tileSize / 4;
  this.snakeGraphics.fillStyle(0xffffff, 1);
  this.snakeGraphics.fillCircle(headX - eyeOffset, headY - eyeOffset, this.tileSize / 8);
  this.snakeGraphics.fillCircle(headX + eyeOffset, headY - eyeOffset, this.tileSize / 8);

  this.snakeGraphics.fillStyle(0x000000, 1);
  this.snakeGraphics.fillCircle(headX - eyeOffset, headY - eyeOffset, this.tileSize / 16);
  this.snakeGraphics.fillCircle(headX + eyeOffset, headY - eyeOffset, this.tileSize / 16);
}



  moveSnake() {
    this.direction = this.nextDirection;

    const head = {
      x: this.snake[0].x + this.direction.x,
      y: this.snake[0].y + this.direction.y
    };

    // Wrap around
    if (head.x < 0) head.x = this.gridWidth - 1;
    if (head.y < 0) head.y = this.gridHeight - 1;
    if (head.x >= this.gridWidth) head.x = 0;
    if (head.y >= this.gridHeight) head.y = 0;

    // Collision with self
    if (this.snake.some(seg => seg.x === head.x && seg.y === head.y)) {
      this.scene.restart();
      return;
    }

    this.snake.unshift(head);

    // Eating bubble
    if (head.x === this.bubble.x && head.y === this.bubble.y) {
      this.applyBubbleEffect(this.bubble);
      this.spawnBubble();
    } else {
      this.snake.pop();
    }
  }

  spawnBubble() {
  let x, y;
  do {
    x = Phaser.Math.Between(0, this.gridWidth - 1);
    y = Phaser.Math.Between(0, this.gridHeight - 1);
  } while (this.snake.some(seg => seg.x === x && seg.y === y));

  const bubbleColors = [
    { color: 0xff0000, effect: 'normal' },
    { color: 0x0000ff, effect: 'slow' },
    { color: 0xffff00, effect: 'fast' },
    { color: 0x00ff00, effect: 'growth' }
  ];

  const chosen = Phaser.Utils.Array.GetRandom(bubbleColors);

  this.bubble = {
    x,
    y,
    radius: Phaser.Math.Between(6, 14),
    color: chosen.color,
    effect: chosen.effect,
    points: Phaser.Math.Between(1, 5)
  };

  // Remove old bubble if exists
  if (this.bubbleSprite) {
    this.bubbleSprite.destroy();
  }

  // Create new bubble sprite
  this.bubbleSprite = this.add.circle(
    this.bubble.x * this.tileSize + this.tileSize / 2,
    this.bubble.y * this.tileSize + this.tileSize / 2,
    this.bubble.radius,
    this.bubble.color
  );
}


applyBubbleEffect(bubble) {
  // Remove the eaten bubble
  if (this.bubbleSprite) {
    this.bubbleSprite.destroy();
    this.bubbleSprite = null;
  }

  // Score based on bubble size
  const pointsFromSize = bubble.radius * 2;
  this.score += pointsFromSize;

  // Particle burst
  const px = bubble.x * this.tileSize + this.tileSize / 2;
  const py = bubble.y * this.tileSize + this.tileSize / 2;
  const burst = this.add.particles(px, py, 'burst', {
    lifespan: 300,
    speed: { min: 50, max: 150 },
    scale: { start: 0.5, end: 0 },
    tint: bubble.color,
    quantity: 100
  });
  this.time.delayedCall(300, () => burst.destroy());

  // Growth
  const growthSegments = Math.max(1, Math.floor(bubble.radius / 2));
  for (let i = 0; i < growthSegments; i++) {
    this.snake.push({ ...this.snake[this.snake.length - 1] });
  }

  // Keep constant speed
  this.moveDelay = 120;
  this.moveTimer.remove(false);
  this.moveTimer = this.time.addEvent({
    delay: this.moveDelay,
    callback: this.moveSnake,
    callbackScope: this,
    loop: true
  });
}


 
}

const config = {
  type: Phaser.CANVAS,
  width: 640,
  height: 480,
  backgroundColor: '#012926ff',
  scene: SnakeGame
};

new Phaser.Game(config);


// class SnakeGame extends Phaser.Scene {
//   constructor() {
//     super('SnakeGame');
//   }

//   create() {
//     this.tileSize = 16;
//     this.gridWidth = Math.floor(this.sys.game.config.width / this.tileSize);
//     this.gridHeight = Math.floor(this.sys.game.config.height / this.tileSize);

//     // Snake starts with 5 segments
//     this.snake = [
//       { x: 8, y: 8 },
//       { x: 7, y: 8 },
//       { x: 6, y: 8 },
//       { x: 5, y: 8 },
//       { x: 4, y: 8 }
//     ];
//     this.direction = { x: 1, y: 0 }; // moving right
//     this.nextDirection = { x: 1, y: 0 };

//     // Spawn first bubble
//     this.spawnBubble();

//     // Controls
//     this.cursors = this.input.keyboard.createCursorKeys();

//     // Movement timer
//     this.moveTimer = this.time.addEvent({
//       delay: 100, // move every 100ms
//       callback: this.moveSnake,
//       callbackScope: this,
//       loop: true
//     });

//     // Score
//     this.score = 0;
//     this.scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '18px', fill: '#fff' });
//   }

//   update() {
//     // Change direction
//     if (this.cursors.up.isDown && this.direction.y === 0) this.nextDirection = { x: 0, y: -1 };
//     else if (this.cursors.down.isDown && this.direction.y === 0) this.nextDirection = { x: 0, y: 1 };
//     else if (this.cursors.left.isDown && this.direction.x === 0) this.nextDirection = { x: -1, y: 0 };
//     else if (this.cursors.right.isDown && this.direction.x === 0) this.nextDirection = { x: 1, y: 0 };

//     // Draw snake
//     this.cameras.main.setBackgroundColor('#000');
//     this.children.removeAll(); // clear previous frame

//     // Draw bubble
//     this.add.circle(
//       this.bubble.x * this.tileSize + this.tileSize / 2,
//       this.bubble.y * this.tileSize + this.tileSize / 2,
//       this.tileSize / 2,
//       this.bubble.color
//     );

//     // Draw snake (head red, body green)
//     for (let i = 0; i < this.snake.length; i++) {
//       const seg = this.snake[i];
//       this.add.circle(
//         seg.x * this.tileSize + this.tileSize / 2,
//         seg.y * this.tileSize + this.tileSize / 2,
//         this.tileSize / 2,
//         i === 0 ? 0xff0000 : 0x00ff00
//       );
//     }

//     // Draw score on top
//     this.add.text(10, 10, `Score: ${this.score}`, {
//       fontFamily: 'ArcadeClassic, Arial, sans-serif',
//       fontSize: '32px',
//       fontStyle: 'bold',
//       stroke: '#000',
//       strokeThickness: 6,
//       fill: '#0b9f98ff',
//       shadow: {
//       offsetX: 2,
//       offsetY: 2,
//       color: '#333',
//       blur: 4,
//       stroke: true,
//       fill: true
//       }
//     }).setDepth(1);
//   }

//   moveSnake() {
//     // Apply direction change
//     this.direction = this.nextDirection;

//     // New head position
//     const head = {
//       x: this.snake[0].x + this.direction.x,
//       y: this.snake[0].y + this.direction.y
//     };

//     // Wrap around screen
//     if (head.x < 0) head.x = this.gridWidth - 1;
//     if (head.y < 0) head.y = this.gridHeight - 1;
//     if (head.x >= this.gridWidth) head.x = 0;
//     if (head.y >= this.gridHeight) head.y = 0;

//     // Check collision with self
//     if (this.snake.some(seg => seg.x === head.x && seg.y === head.y)) {
//       this.scene.restart();
//       return;
//     }

//     // Add head
//     this.snake.unshift(head);

//     // Check bubble collision
//     if (head.x === this.bubble.x && head.y === this.bubble.y) {
//       this.score += this.bubble.points;
//       this.spawnBubble();
//     } else {
//       // Remove tail if not eating
//       this.snake.pop();
//     }
//   }

//   spawnBubble() {
//     let x, y;
//     do {
//       x = Phaser.Math.Between(0, this.gridWidth - 1);
//       y = Phaser.Math.Between(0, this.gridHeight - 1);
//     } while (this.snake.some(seg => seg.x === x && seg.y === y));

//     const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00];
//     const points = Phaser.Math.Between(1, 3);

//     this.bubble = { x, y, color: Phaser.Utils.Array.GetRandom(colors), points };
//   }
// }

// const config = {
//   type: Phaser.CANVAS,
//   width: 640,
//   height: 480,
//   scene: SnakeGame
// };

// new Phaser.Game(config);
