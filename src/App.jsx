import React, { Component } from 'react';
import CardList from './js/components/card/CardList'
import Header from './js/components/header'
import styled from 'styled-components'
import SearchButton from './js/components/searchbox'
import './styles/index.css'
import Scroll from './js/components/scroll'
import ErrorBoundary from './js/components/error'

const StyledApp=styled.div`

`

class App extends Component {
  constructor(props) {
    super(props)
    this.state = {
      users: [],
      searchlist: '',
      loaded: false,
      error: false
    }
    this.controller = null
  }

  componentDidMount() {
    this.controller = new AbortController()
    fetch('https://jsonplaceholder.typicode.com/users', {
      signal: this.controller.signal
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Request failed with status ' + response.status)
      }
      return response.json()
    })
    .then(res => {
      if (!Array.isArray(res)) {
        throw new Error('Unexpected response')
      }
      if (!this.controller.signal.aborted) {
        this.setState({users: res, loaded: true})
      }
    })
    .catch(() => {
      if (!this.controller.signal.aborted) {
        this.setState({error: true, loaded: true})
      }
    })
  }

  componentWillUnmount() {
    this.controller.abort()
  }

  onSearchChange = (event) => {
    this.setState({searchlist: event.target.value})
  }

  render() {
    if (this.state.error) {
      return <h2 role="alert">Unable to load friends. Please refresh the page and try again.</h2>
    }

    if (!this.state.loaded) {
      return <h2>Loading</h2>
    }

    const filteredRobots = this.state.users.filter(user => {
      return user.name.toLowerCase().includes(this.state.searchlist.toLowerCase())
    })

    return (
      <StyledApp>
        <Header/>
        <SearchButton searchChange = {this.onSearchChange}/>
        <Scroll>
          <ErrorBoundary>
            {filteredRobots.length === 0
              ? <p>No friends found</p>
              : <CardList users={filteredRobots}/>}
          </ErrorBoundary>
        </Scroll>
      </StyledApp>
    );
  }
}

export default App;
