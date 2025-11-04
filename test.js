// 游戏功能测试脚本
// 在浏览器控制台运行此脚本以测试游戏基本功能

function testGameFunctionality() {
    console.log('开始测试游戏功能...');
    
    // 测试1: 检查核心对象是否存在
    console.log('\n测试1: 核心对象检查');
    console.log('- sentenceLibrary存在:', typeof sentenceLibrary !== 'undefined');
    console.log('- currentGameState存在:', typeof currentGameState !== 'undefined');
    console.log('- dom对象存在:', typeof dom !== 'undefined');
    
    // 测试2: 检查关键函数是否存在
    console.log('\n测试2: 关键函数检查');
    console.log('- selectRandomSentence存在:', typeof selectRandomSentence === 'function');
    console.log('- startTimer存在:', typeof startTimer === 'function');
    console.log('- handleTyping存在:', typeof handleTyping === 'function');
    console.log('- calculateStats存在:', typeof calculateStats === 'function');
    console.log('- completeSentence存在:', typeof completeSentence === 'function');
    console.log('- endGame存在:', typeof endGame === 'function');
    
    // 测试3: 句子库测试
    console.log('\n测试3: 句子库测试');
    if (typeof sentenceLibrary !== 'undefined') {
        console.log('- 简单难度句子数量:', sentenceLibrary.easy?.length || 0);
        console.log('- 中等难度句子数量:', sentenceLibrary.medium?.length || 0);
        console.log('- 困难难度句子数量:', sentenceLibrary.hard?.length || 0);
    }
    
    // 测试4: DOM元素检查
    console.log('\n测试4: 关键DOM元素检查');
    const criticalElements = [
        'startGameButton', 'pauseGameButton', 'typingInput', 'sentenceDisplay', 
        'timerDisplay', 'wpmDisplay', 'accuracyDisplay', 'scoreDisplay'
    ];
    criticalElements.forEach(element => {
        console.log(`- ${element}存在:`, !!dom[element]);
    });
    
    console.log('\n测试完成! 修复任何显示为false的项目。');
}

// 运行测试
testGameFunctionality();