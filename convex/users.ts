import { ConvexError, v } from 'convex/values'
import {
  MutationCtx,
  QueryCtx,
  internalMutation,
  query,
  mutation,
} from './_generated/server'
import { roles } from './schema'

export async function getUser(
  ctx: QueryCtx | MutationCtx,
  tokenIdentifier: string
) {
  const user = await ctx.db
    .query('users')
    .withIndex('by_tokenIdentifier', (q) =>
      q.eq('tokenIdentifier', tokenIdentifier)
    )
    .first()

  if (!user) {
    throw new ConvexError('User should have been defined.')
  }

  return user
}

export const createUser = internalMutation({
  args: { tokenIdentifier: v.string(), name: v.string(), image: v.string() },
  async handler(ctx, args) {
    await ctx.db.insert('users', {
      tokenIdentifier: args.tokenIdentifier,
      orgIds: [],
      name: args.name,
      image: args.image,
    })
  },
})

export const updateUser = internalMutation({
  args: { tokenIdentifier: v.string(), name: v.string(), image: v.string() },
  async handler(ctx, args) {
    const user = await ctx.db
      .query('users')
      .withIndex('by_tokenIdentifier', (q) =>
        q.eq('tokenIdentifier', args.tokenIdentifier)
      )
      .first()

    if (!user) {
      throw new ConvexError('No user with this token was found')
    }

    await ctx.db.patch(user._id, {
      name: args.name,
      image: args.image,
    })
  },
})

export const addOrgToUser = internalMutation({
  args: { tokenIdentifier: v.string(), orgId: v.string(), role: roles },
  async handler(ctx, args) {
    const user = await getUser(ctx, args.tokenIdentifier)

    await ctx.db.patch(user._id, {
      orgIds: [...user.orgIds, { orgId: args.orgId, role: args.role }],
    })
  },
})

export const updateRoleInOrgForUser = internalMutation({
  args: { tokenIdentifier: v.string(), orgId: v.string(), role: roles },
  async handler(ctx, args) {
    const user = await getUser(ctx, args.tokenIdentifier)

    const org = user.orgIds.find((org) => org.orgId === args.orgId)

    if (!org) {
      throw new ConvexError(
        'Expected an org on the user but was not found when updating'
      )
    }

    org.role = args.role

    await ctx.db.patch(user._id, {
      orgIds: user.orgIds,
    })
  },
})

export const getUserProfile = query({
  args: { userId: v.id('users') },
  async handler(ctx, args) {
    const identity = await ctx.auth.getUserIdentity()

    if (!identity) {
      return {
        name: 'Unknown User',
        image: undefined,
      }
    }

    const user = await ctx.db
      .query('users')
      .withIndex('by_tokenIdentifier', (q) =>
        q.eq('tokenIdentifier', identity.tokenIdentifier)
      )
      .first()

    return {
      name: user?.name || identity.name || 'Unknown User',
      image: user?.image || identity.pictureUrl,
    }
  },
})

export const getAcc = query({
  args: {},
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity()

    if (!identity) {
      return null
    }
    const user = await getUser(ctx, identity.tokenIdentifier)

    if (!user) {
      return null
    }

    return user
  },
})

export const createCurrentUser = mutation({
  args: {},
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity()

    if (!identity) {
      throw new ConvexError('You have to be logged in to perform this action!')
    }

    // Check if user already exists
    const existingUser = await ctx.db
      .query('users')
      .withIndex('by_tokenIdentifier', (q) =>
        q.eq('tokenIdentifier', identity.tokenIdentifier)
      )
      .first()

    if (existingUser) {
      return existingUser
    }

    // Create new user
    const userId = await ctx.db.insert('users', {
      tokenIdentifier: identity.tokenIdentifier,
      name: identity.name ?? 'Unknown User',
      image: identity.pictureUrl,
      orgIds: [],
    })

    return await ctx.db.get(userId)
  },
})

export const getCurrentUserProfile = query({
  args: {},
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity()

    if (!identity) {
      console.log('No identity found')
      return {
        name: 'Unknown User',
        image: undefined,
      }
    }

    // Access custom JWT claims
    const customClaims = (identity as any).customClaims || {}
    console.log('Custom claims:', customClaims)

    const name = customClaims.name || identity.name || 'Unknown User'
    const image = customClaims.picture || identity.pictureUrl

    console.log('Returning profile:', { name, image })

    return {
      name,
      image,
    }
  },
})
