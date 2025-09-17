## Setups :

- Error Setup : done
- Bloom filter : done
- Pubsub Setup : to send notification on mail to be done.


## API Endpoints

### Auth
- `POST /auth/login` - done
- `POST /auth/signup` - done
- `GET /auth/google` - done
- `POST /auth/change-password` - done
- `POST /auth/refresh` *(later)*
- `POST /auth/forgot-password` *(later)*

### Users
- `GET /users/me` - done
- `PATCH /users/me/profile` - done

### Preferences
- `POST /users/me/preferences` - done 
- `PATCH /users/me/preferences` - done
- `GET /users/me/preferences` - done

### Connections
- `PUT /request/send/:status/:userId` - done (status - if(ignored) bf(user.id) -> toUserId) 
- `PATCH /request/send/:status/:requestId` - Done
(status - If(rejected) -> bf(user.id) -> fromUserId)


### Feed
- `GET /users/me/requests` - done : 
- `GET /users/me/connections` - done
- `GET /request/from/me` 
- `GET /users/me/feed` - done


## Logics for Implememtation :
### Logic to get feed :
(get all the users  from user preference (populate user) -> filter out those users who is inside bloom filter of this particular user).
Then sort users:
get my lookingfor if match with someone profession, experience_level or about, along with pagination

### Logic to create or modify requests:
- creation request : can either ignore or interested in a user
- modification by user2 :
 can either accept or rejected a request if the request status is not interested, 
- user2 cannot send a request to user1.

### All Events :
- on user signup.
- on some one accept your request.
- on someone show interest in you, interests in you.

## Flaws :
- password not stored in case of google user
- refresh token logic in case of google signup


## Remaining:
- Multiple user creation. - done
- Their preferences creation. - done
- event based set up
- Connection request creation. after frontend completion

- get my connections(Modification) - done 
- Socket io SET UP- done.
- Chat store - schema  and apis to send message and get message -done
- enable or disable bloom filter - done
- by default photoUrl. - done
- api get all the chats. - done

- disable redis. - done.

- skip this user for now - tbd.(logic change)
- MODIFICATION IN FEED API - tbd.(logic change)
- google signup. - TBD
- event based enable. - Send Email or notification.
- feed Modification. - what will happend when feed get over. (how to get next set of feed).




