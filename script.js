const cityinput=document.querySelector('.city-input')
const searchBtn=document.querySelector('.search-btn')

const weatherInfoSection=document.querySelector('.weather-info')
const notFoundSection=document.querySelector('.not-found')
const searchCitySection=document.querySelector('.search-city')

const countrytxt=document.querySelector('.country-text')
const temptxt=document.querySelector('.temp-txt')
const conditionTxt=document.querySelector('.condition-txt')
const humidityValuetxt=document.querySelector('.humidity-value-text')
const windValuetxt=document.querySelector('.wind-value-text')
const weatherSummaryImg=document.querySelector('.weather-summary-img')
const currentDateTxt=document.querySelector('.current-date-txt')

const forecastItemsContainer=document.querySelector('.forecast-items-container')

const apikey='98a04c21c975485fa8ef8c7e50bf4239'

searchBtn.addEventListener("click",()=>{
    if(cityinput.value.trim()!=''){
        // console.log(cityinput.value)
        updateWeatherInfo(cityinput.value)
        cityinput.value=''
        cityinput.blur()
    }

})

cityinput.addEventListener("keydown" ,(event)=>{                  //event will give info about the key pressed as soon as the key is pressed.It returns a object containing various parameters
    if(event.key=='Enter' && cityinput.value.trim()!=''){
        // console.log(event)
        // console.log(cityinput.value)
        updateWeatherInfo(cityinput.value)
        cityinput.value=''
        cityinput.blur()
    }
})

async function getfetchdata(endPoint,city){
    //https://api.openweathermap.org/data/2.5/weather?q={city name}&appid={API key}       weather can be replaced by forecast
    const apiUrl=`https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apikey}&units=metric`

    const response= await fetch(apiUrl)

    return response.json()
}

function getweathericon(id){
    //each weather is associated with a id we can see it on google
    if(id<=232) return 'thunderstorm.svg'
    if(id<=321) return 'drizzle.svg'
    if(id<=531) return 'rain.svg'
    if(id<=622) return 'snow.svg'
    if(id<=781) return 'atmosphere.svg'
    if(id<=800) return 'clear.svg'
    else return 'clouds.svg'
}

function getCurrentDate(){
    const currentDate=new Date()          //gives date time gmt+ so need to change
    const options={
        weekday: 'short',
        day: '2-digit',
        month: 'short'
    }
    return currentDate.toLocaleDateString('en-GB',options)
}

async function updateWeatherInfo(city){
        const weatherData=await getfetchdata('weather',city)
        console.log(weatherData)

        if(weatherData.cod!=200){               //cod is one of the values returned when api called , it is 200 for success/true and 404 for error
            showDisplaySection(notFoundSection)
            return
        }

        
        const {
            name: country,                   //this will take the data from weatherdata and assign it to the variables 
            main: {temp,humidity},
            weather: [{id , main}],        //it is in the form of array when in weatherdata
            wind: {speed}
            
        }=weatherData
        
        countrytxt.textContent=country;
        temptxt.textContent=Math.round(temp) + ' °C';
        conditionTxt.textContent = main
        humidityValuetxt.textContent = humidity + '%'
        windValuetxt.textContent= speed + 'M/s'
        
        weatherSummaryImg.src=`assets/weather/${getweathericon(id)}`
        currentDateTxt.textContent=getCurrentDate()

        await updateForecastsInfo(city)
        showDisplaySection(weatherInfoSection)
}       

async function updateForecastsInfo(city){
    const forecastsdata= await getfetchdata('forecast' ,city)      
    console.log(forecastsdata)                //returns object containing list of objects of forecast 
    timeTaken='12:00:00'
    todayDate=new Date().toISOString().split('T')[0]  
    //toiosostring separates date and time with T , then split with split it from T and return array with both parts 
    console.log(todayDate)

    forecastItemsContainer.innerHTML=''
    forecastsdata.list.forEach((forecastWeather)=>{         //all the arrays are inside the list in forecastsdata
        // console.log(forecastWeather)
        //lets take only the time  at 12:00:00
        if(forecastWeather.dt_txt.includes(timeTaken) && !forecastWeather.dt_txt.includes(todayDate)){                //includes return true or false
            console.log(forecastWeather)
            updateForecastsItems(forecastWeather)
        }
    })
}

function updateForecastsItems(weatherData){
        const {
            dt_txt: date,
            weather:[{id}],
            main:{temp}
        }=weatherData

        const datetaken= new Date(date)
        const dateOptions={
            day: '2-digit',
            month: 'short'
        }

        const dateResult=datetaken.toLocaleDateString('en-GB',dateOptions)

        forecastItem=`<div class="forecast-item">
                    <h5 class="forecast-item-date">${dateResult}</h5>
                    <img src="assets/weather/${getweathericon(id)}" class="forecast-item-img">
                    <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5>
                </div>
        `

        forecastItemsContainer.insertAdjacentHTML('beforeend',forecastItem)
}

function showDisplaySection(section){
    [weatherInfoSection,notFoundSection,searchCitySection].forEach((section)=> section.style.display='none')
    
    section.style.display='flex';
    
}