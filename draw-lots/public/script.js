// 抓阄小程序主逻辑
document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const participantsTextarea = document.getElementById('participants');
    const drawCountInput = document.getElementById('drawCount');
    const animationSpeedSelect = document.getElementById('animationSpeed');
    const drawBtn = document.getElementById('drawBtn');
    const resetBtn = document.getElementById('resetBtn');
    const addDemoBtn = document.getElementById('addDemo');
    const clearAllBtn = document.getElementById('clearAll');
    const resultDisplay = document.getElementById('resultDisplay');
    const historyList = document.getElementById('historyList');
    const totalParticipantsEl = document.getElementById('totalParticipants');
    const totalDrawsEl = document.getElementById('totalDraws');
    const uniqueWinnersEl = document.getElementById('uniqueWinners');
    
    // 程序状态
    let participants = [];
    let history = [];
    let winnersHistory = new Set();
    let isDrawing = false;
    
    // 示例名单
    const demoParticipants = [
        "张三", "李四", "王五", "赵六", 
        "钱七", "孙八", "周九", "吴十",
        "郑十一", "王十二", "刘十三", "陈十四"
    ];
    
    // 初始化
    function init() {
        loadFromLocalStorage();
        updateParticipantsList();
        updateStats();
        renderHistory();
        
        // 添加示例名单
        addDemoBtn.addEventListener('click', function() {
            participantsTextarea.value = demoParticipants.join('\n');
            updateParticipantsList();
        });
        
        // 清空名单
        clearAllBtn.addEventListener('click', function() {
            participantsTextarea.value = '';
            updateParticipantsList();
        });
        
        // 开始抓阄
        drawBtn.addEventListener('click', startDraw);
        
        // 重置
        resetBtn.addEventListener('click', resetDraw);
        
        // 输入变化时更新参与者列表
        participantsTextarea.addEventListener('input', updateParticipantsList);
        
        // 抽取数量变化验证
        drawCountInput.addEventListener('change', validateDrawCount);
    }
    
    // 从本地存储加载数据
    function loadFromLocalStorage() {
        const savedHistory = localStorage.getItem('drawHistory');
        if (savedHistory) {
            history = JSON.parse(savedHistory);
            history.forEach(item => {
                item.winners.forEach(winner => winnersHistory.add(winner));
            });
        }
    }
    
    // 保存到本地存储
    function saveToLocalStorage() {
        localStorage.setItem('drawHistory', JSON.stringify(history));
    }
    
    // 更新参与者列表
    function updateParticipantsList() {
        const text = participantsTextarea.value.trim();
        participants = text.split('\n')
            .map(name => name.trim())
            .filter(name => name.length > 0);
        
        // 更新统计
        totalParticipantsEl.textContent = participants.length;
        
        // 验证抽取数量
        validateDrawCount();
    }
    
    // 验证抽取数量
    function validateDrawCount() {
        const drawCount = parseInt(drawCountInput.value);
        const participantCount = participants.length;
        
        if (drawCount < 1) {
            drawCountInput.value = 1;
        } else if (drawCount > participantCount) {
            drawCountInput.value = participantCount;
            alert(`抽取数量不能超过参与者总数 (${participantCount})`);
        }
    }
    
    // 开始抓阄
    function startDraw() {
        if (isDrawing) return;
        
        // 验证参与者数量
        if (participants.length < 2) {
            alert('请至少添加2个参与者！');
            return;
        }
        
        const drawCount = parseInt(drawCountInput.value);
        if (drawCount > participants.length) {
            alert(`抽取数量不能超过参与者总数 (${participants.length})`);
            return;
        }
        
        isDrawing = true;
        drawBtn.disabled = true;
        drawBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 抽取中...';
        
        // 显示抽取动画
        showDrawingAnimation(drawCount);
    }
    
    // 显示抽取动画
    function showDrawingAnimation(drawCount) {
        const animationSpeed = animationSpeedSelect.value;
        const speedMap = { fast: 50, normal: 100, slow: 200 };
        const speed = speedMap[animationSpeed];
        
        const totalCycles = 20; // 动画循环次数
        let currentCycle = 0;
        
        resultDisplay.innerHTML = '';
        
        // 创建显示元素
        const tempResults = [];
        for (let i = 0; i < drawCount; i++) {
            const tempEl = document.createElement('div');
            tempEl.className = 'result-item';
            tempEl.textContent = '???';
            tempEl.style.opacity = '0.7';
            resultDisplay.appendChild(tempEl);
            tempResults.push(tempEl);
        }
        
        // 动画函数
        function animate() {
            // 随机显示名字
            for (let i = 0; i < drawCount; i++) {
                const randomIndex = Math.floor(Math.random() * participants.length);
                tempResults[i].textContent = participants[randomIndex];
            }
            
            currentCycle++;
            
            if (currentCycle < totalCycles) {
                setTimeout(animate, speed);
            } else {
                // 动画结束，显示最终结果
                showFinalResults(drawCount, tempResults);
            }
        }
        
        // 开始动画
        setTimeout(animate, speed);
    }
    
    // 显示最终结果
    function showFinalResults(drawCount, tempResults) {
        // 随机选择不重复的获奖者
        const shuffled = [...participants].sort(() => Math.random() - 0.5);
        const winners = shuffled.slice(0, drawCount);
        
        // 显示最终获奖者
        resultDisplay.innerHTML = '';
        winners.forEach((winner, index) => {
            setTimeout(() => {
                const winnerEl = document.createElement('div');
                winnerEl.className = 'result-item';
                winnerEl.textContent = winner;
                resultDisplay.appendChild(winnerEl);
                
                // 添加到历史记录
                winnersHistory.add(winner);
                
                // 如果是最后一个，完成抽取
                if (index === winners.length - 1) {
                    finishDraw(winners);
                }
            }, index * 300);
        });
    }
    
    // 完成抽取
    function finishDraw(winners) {
        // 记录历史
        const drawRecord = {
            winners: winners,
            totalParticipants: participants.length,
            time: new Date().toLocaleString()
        };
        
        history.unshift(drawRecord);
        if (history.length > 10) history = history.slice(0, 10); // 只保留最近10条
        
        // 保存到本地存储
        saveToLocalStorage();
        
        // 更新界面
        renderHistory();
        updateStats();
        
        // 恢复按钮状态
        isDrawing = false;
        drawBtn.disabled = false;
        drawBtn.innerHTML = '<i class="fas fa-dice"></i> 开始抓阄';
    }
    
    // 重置抽取
    function resetDraw() {
        resultDisplay.innerHTML = `
            <div class="initial-message">
                <i class="fas fa-hand-point-up"></i>
                <p>点击"开始抓阄"按钮查看结果</p>
            </div>
        `;
    }
    
    // 渲染历史记录
    function renderHistory() {
        if (history.length === 0) {
            historyList.innerHTML = '<div class="empty-history">暂无历史记录</div>';
            return;
        }
        
        historyList.innerHTML = '';
        history.forEach(record => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            historyItem.innerHTML = `
                <div class="history-info">
                    <div class="winners">${record.winners.join(', ')}</div>
                    <div class="details">从 ${record.totalParticipants} 人中抽取</div>
                </div>
                <div class="time">${record.time}</div>
            `;
            
            historyList.appendChild(historyItem);
        });
    }
    
    // 更新统计信息
    function updateStats() {
        totalDrawsEl.textContent = history.length;
        uniqueWinnersEl.textContent = winnersHistory.size;
    }
    
    // 初始化程序
    init();
});