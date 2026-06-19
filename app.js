const express = require('express');
const app = express(); // Webサーバーの土台を作成
const PORT = 3000; // ポート番号

// DB共通モジュールをインポート
const { executeQuery, closePool } = require('./db');

// ミドルウェアでJSON形式のリクエストボディを自動的にパース
app.use(express.json());

// サーバーエラーを処理する共通関数
function handleServerError(res, error, message = 'サーバーエラー') {
    console.error(error);
    res.status(500).json({ error: message });
}

app.post('/todos', async(req, res) => {
    const { title, priority, status } = req.body;
    console.log(req.body);
    console.log({ title, priority, status });
    try{
            const result = await executeQuery(
                'INSERT INTO todos (title, priority, status) VALUES (?, ?, ?);',
                [title, priority, status]
            );
    res.status(201).json({ id: result.insertId, title, priority, status });

    }catch(err){
        handleServerError(res, err, 'ユーザー追加に失敗しました');
    }
})
// ユーザーリストの読み取り(Read)
app.get('/todos', async (req, res) => {
    try { // SELECT文を実行し、結果をJSON形式で取得
        const rows = await executeQuery('SELECT * FROM todos;');

        // ユーザーリストが空でも異常とは言い切れないため、エラーがなければ200 OKを返却
        res.status(200).json(rows);
    } catch (err) { // エラー処理
        handleServerError(res, err);
    }
});
// ユーザーの更新(Update)
app.put('/todos/:id', async (req, res) => {
    const { title, priority, status } = req.body;
    try { // UPDATE文を実行し、結果をJSON形式で取得
        const result = await executeQuery(
            'UPDATE todos SET title = ?, priority = ?, status = ? WHERE id = ?;',
            [title, priority, status, req.params.id]
        );

        // 1行も更新されていなければ404 Not Foundを返却
        result.affectedRows === 0
        ? res.status(404).json({ error: '更新対象のユーザーが見つかりません' })
        : res.status(200).json({ id: req.params.id, title, priority, status });
    } catch (err) { // エラー処理
        handleServerError(res, err, 'ユーザー更新に失敗しました');
    }
});
// ユーザーの削除(delete)
app.delete('/todos/:id', async (req, res) => {
    const { title, priority, status } = req.body;
    try { // UPDATE文を実行し、結果をJSON形式で取得
        const result = await executeQuery(
            'DELETE FROM todos title = ?, priority = ?, status = ? WHERE id = ?;',
            [title, priority, status, req.params.id]
        );

        // 1行も更新されていなければ404 Not Foundを返却
        result.affectedRows === 0
        ? res.status(404).json({ error: '削除対象のユーザーが見つかりません' })
        : res.status(200).json({ id: req.params.id, title, priority, status });
    } catch (err) { // エラー処理
        handleServerError(res, err, 'ユーザー削除に失敗しました');
    }
});

// Webサーバーを起動
app.listen(PORT, () => {
    console.log(`${PORT}番ポートでWebサーバーが起動しました。`);
});

