// JavaScript Document

function toggleVoteToPetition() {
	document.getElementById('voteImage').src='/tm/missing.gif';
	document.getElementById('mainPageVote').style.display='none';
	document.getElementById('petitionImage').src='/tm/missing.gif';
	document.getElementById('mainPagePetition').style.display='inline';
}

function togglePetitionToVote() { 
	document.getElementById('voteImage').src='/tm/missing.gif';
	document.getElementById('mainPageVote').style.display='inline';
	document.getElementById('petitionImage').src='/tm/missing.gif';
	document.getElementById('mainPagePetition').style.display='none';
}


function toggleSiteToBlog() {
	document.getElementById('siteImage').src='/tm/missing.gif';
	document.getElementById('mainSite').style.display='none';
	document.getElementById('blogImage').src='/tm/missing.gif';
	document.getElementById('mainBlog').style.display='inline';
}

function toggleBlogToSite() { 
	document.getElementById('siteImage').src='/tm/missing.gif';
	document.getElementById('mainSite').style.display='inline';
	document.getElementById('blogImage').src='/tm/missing.gif';
	document.getElementById('mainBlog').style.display='none';
}

function toggleSceneToSound() {
	document.getElementById('see').src='/tm/missing.gif';
	document.getElementById('scene').style.display='none';
	document.getElementById('listen').src='/tm/missing.gif';
	document.getElementById('sound').style.display='inline';
}

function toggleSoundToScene() { 
	document.getElementById('see').src='/tm/missing.gif';
	document.getElementById('scene').style.display='inline';
	document.getElementById('listen').src='/tm/missing.gif';
	document.getElementById('sound').style.display='none';
}

function toggleWeatherToPraying() {
	document.getElementById('prayImage').src='/tm/missing.gif';
	document.getElementById('weth').style.display='none';
	document.getElementById('wethImage').src='/tm/missing.gif';
	document.getElementById('pray').style.display='inline';
}

function togglePrayingToWeather() { 
	document.getElementById('prayImage').src='/tm/missing.gif';
	document.getElementById('weth').style.display='inline';
	document.getElementById('wethImage').src='/tm/missing.gif';
	document.getElementById('pray').style.display='none';
}
