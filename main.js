'use strict'
{
	const boardElement = document.getElementById('board');
	const messageElement = document.getElementById('message');

	let boardState = []; // 盤面のデータ (0:空, 1:黒, 2:白)
	let currentPlayer = 1; // 黒からスタート

	// 盤面を作る関数
	function createBoard() {
		boardElement.innerHTML = ''; // 中身をリセット
		boardState = [];

		for (let r = 0; r < 8; r++) {
			const row = [];
			for (let c = 0; c < 8; c++) {
				const cell = document.createElement('div');
				cell.classList.add('cell');

				// 座標をデータ属性として保持
				cell.dataset.row = r;
				cell.dataset.column = c;

				// クリックイベント
				cell.addEventListener('click', () => handleCellClick(r, c));

				boardElement.appendChild(cell);
				row.push(0);
			}
			boardState.push(row);
		}
	}

	// 初期配置をセットする関数
	function setupGame() {
		boardState[3][3] = 2; // 白
		boardState[3][4] = 1; // 黒
		boardState[4][3] = 1; // 黒
		boardState[4][4] = 2; // 白
		updateDisplay();
	}

	// 画面を描き直す関数
	function updateDisplay() {
		const cells = document.querySelectorAll('.cell');

		cells.forEach((cell) => {
			const r = cell.dataset.row;
			const c = cell.dataset.column;
			const state = boardState[r][c];

			cell.innerHTML = ''; // 石を一度消す

			if (state !== 0) {
				const stone = document.createElement('div');
				stone.classList.add('stone');
				if (state === 1) stone.classList.add('black');
				if (state === 2) stone.classList.add('white');
				cell.appendChild(stone);
			}
		});

		// メッセージの更新
		if (currentPlayer === 1) {
			messageElement.textContent = "次は 黒 の番です";
			messageElement.classList.add('black-turn');
		} else {
			messageElement.textContent = "次は 白 の番です";
			messageElement.classList.add('black-turn');
		}
	}

	// クリックした時の処理
	function handleCellClick(r, c) {
		if (boardState[r][c] !== 0) return;

		// ひっくり返せる石があるかチェック（第三引数をtrueにして実際に実行）
		const canFlip = flipStones(r, c, true);

		if (canFlip) {
			boardState[r][c] = currentPlayer;
			currentPlayer = (currentPlayer === 1) ? 2 : 1;

			if (!canMove(currentPlayer)) {
				currentPlayer = (currentPlayer === 1) ? 2 : 1; // 再び交代

				//二人とも置けなければゲーム終了
				if (!canMove(currentPlayer)) {
					updateDisplay();
					setTimeout(showResult, 100);//結果を表示
					return;
				} else {
					alert((currentPlayer === 1 ? "黒" : "白") + "は置ける場所がないのでパスします。");
				}
			}
			updateDisplay();
		} else {
			alert("そこには置けません！");
		}
	}

	// 実行
	createBoard();
	setupGame();


	//ひっくり返す処理------------------------------------------------------------------------------
	function flipStones(r, c, applyFlip = false) {
		const opponent = (currentPlayer === 1) ? 2 : 1;
		let canFlipTotal = false;

		// 8方向の移動量（[行の移動, 列の移動]）
		const directions = [
			[-1, -1], [-1, 0], [-1, 1], // 上側
			[0, -1], [0, 1],  // 左右
			[1, -1], [1, 0], [1, 1]   // 下側
		];

		for (const [dr, dc] of directions) {
			let nr = r + dr;
			let nc = c + dc;
			let stonesToFlip = []; // この方向にひっくり返せる石の座標リスト

			// 1. 隣が相手の石かチェック
			while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && boardState[nr][nc] === opponent) {
				stonesToFlip.push([nr, nc]);
				nr += dr;
				nc += dc;
			}

			// 2. その先に自分の石があるかチェック
			if (stonesToFlip.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && boardState[nr][nc] === currentPlayer) {
				canFlipTotal = true;
				if (applyFlip) {
					// 実際に配列のデータを書き換える
					for (const [fr, fc] of stonesToFlip) {
						boardState[fr][fc] = currentPlayer;
					}
				}
			}
		}
		return canFlipTotal;
	}

	//おける場所が一つでもあるか判定する、手番を自動で交代
	function canMove(player) {
		// 全てのマスをチェック
		for (let r = 0; r < 8; r++) {
			for (let c = 0; c < 8; c++) {
				// 空いているマスに対して
				if (boardState[r][c] === 0) {
					// 仮に今のプレイヤーが置いたとして、ひっくり返せるかチェック
					// (currentPlayerを一時的に入れ替えて判定)
					const savedPlayer = currentPlayer;
					currentPlayer = player;
					const result = flipStones(r, c, false); // falseなので実際にはひっくり返さない
					currentPlayer = savedPlayer;

					if (result) return true; // 一箇所でも置ければOK
				}
			}
		}
		return false; // どこにも置けない
	}

	//勝敗判定
	function showResult() {
		let blackCount = 0;
		let whiteCount = 0;

		// 盤面を全部走査して数を数える
		for (let r = 0; r < 8; r++) {
			for (let c = 0; c < 8; c++) {
				if (boardState[r][c] === 1) blackCount++;
				if (boardState[r][c] === 2) whiteCount++;
			}
		}

		let resultMessage = `【結果】\n黒: ${blackCount}個\n白: ${whiteCount}個\n`;

		if (blackCount > whiteCount) {
			resultMessage += "黒の勝ちです！";
			messageElement.classList.add('black-turn');
		} else if (whiteCount > blackCount) {
			resultMessage += "白の勝ちです！";
			messageElement.classList.add('white-turn');
		} else {
			resultMessage += "引き分けです！";
		}

		alert(resultMessage);
		messageElement.textContent = "ゲーム終了！ " + resultMessage.replace("\n", " ");
	}
}
